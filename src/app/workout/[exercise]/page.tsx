'use client';

import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useCamera } from '@/hooks/useCamera';
import { usePoseEstimation } from '@/hooks/usePoseEstimation';
import { useExerciseSession } from '@/hooks/useExerciseSession';
import { useExerciseStore } from '@/stores/exercise-store';
import CameraView from '@/components/camera/CameraView';
import CameraSetup from '@/components/camera/CameraSetup';
import FormScoreGauge from '@/components/exercise/FormScoreGauge';
import FormFeedback from '@/components/exercise/FormFeedback';
import RepCounter from '@/components/exercise/RepCounter';
import SetSummary from '@/components/exercise/SetSummary';
import { judgeSquat } from '@/lib/exercises/squat-judge';
import { judgeDeadlift } from '@/lib/exercises/deadlift-judge';
import { judgeBench } from '@/lib/exercises/bench-judge';
import type { ExerciseType } from '@/lib/exercises/types';

const EXERCISE_NAMES: Record<ExerciseType, string> = {
  squat: 'スクワット',
  deadlift: 'デッドリフト',
  bench: 'ベンチプレス',
};

export default function ExercisePage() {
  const params = useParams();
  const router = useRouter();
  const exerciseParam = params.exercise as string;

  const validExercises: ExerciseType[] = ['squat', 'deadlift', 'bench'];
  const exercise = validExercises.includes(exerciseParam as ExerciseType)
    ? (exerciseParam as ExerciseType)
    : null;

  if (!exercise) {
    router.replace('/workout');
    return null;
  }

  return <ExerciseContent exercise={exercise} />;
}

function ExerciseContent({ exercise }: { exercise: ExerciseType }) {
  const router = useRouter();
  const { videoRef, isReady: cameraReady, error: cameraError, isFrontCamera, startCamera, stopCamera, flipCamera } = useCamera();
  const { landmarks, isModelLoaded, modelError, startEstimation, stopEstimation, retryLoad } = usePoseEstimation();
  const { processFrame, startSession, endSet } = useExerciseSession(exercise);
  const store = useExerciseStore();

  const showSummary = !store.isActive && store.reps.length > 0;
  const sessionStartedRef = useRef(false);
  const processedLandmarksRef = useRef(landmarks);

  // Compute joint statuses as derived state from landmarks
  const jointStatuses = useMemo(() => {
    if (!landmarks) return [];
    let result;
    switch (exercise) {
      case 'squat':
        result = judgeSquat(landmarks);
        break;
      case 'deadlift':
        result = judgeDeadlift(landmarks);
        break;
      case 'bench':
        result = judgeBench(landmarks);
        break;
    }
    return result.jointStatuses;
  }, [landmarks, exercise]);

  // Process landmarks when they change - use effect only for side effects (store updates)
  useEffect(() => {
    if (landmarks && sessionStartedRef.current && landmarks !== processedLandmarksRef.current) {
      processedLandmarksRef.current = landmarks;
      processFrame(landmarks);
    }
  }, [landmarks, processFrame]);

  const handleStart = useCallback(async () => {
    await startCamera();
  }, [startCamera]);

  // Start estimation when camera is ready
  useEffect(() => {
    if (cameraReady && isModelLoaded && videoRef.current && !sessionStartedRef.current) {
      startEstimation(videoRef.current);
      store.setExercise(exercise);
      startSession();
      sessionStartedRef.current = true;
    }
  }, [cameraReady, isModelLoaded, videoRef, startEstimation, exercise, store, startSession]);

  const handleEndSet = useCallback(async () => {
    stopEstimation();
    await endSet();
  }, [stopEstimation, endSet]);

  const handleNewSet = useCallback(() => {
    startSession();
    if (videoRef.current && isModelLoaded) {
      startEstimation(videoRef.current);
    }
  }, [startSession, videoRef, isModelLoaded, startEstimation]);

  const handleEndWorkout = useCallback(() => {
    stopCamera();
    stopEstimation();
    router.push('/workout');
  }, [stopCamera, stopEstimation, router]);

  const handleBack = useCallback(() => {
    stopCamera();
    stopEstimation();
    router.push('/workout');
  }, [stopCamera, stopEstimation, router]);

  // Compute summary data
  const avgScore =
    store.reps.length > 0
      ? Math.round(store.reps.reduce((sum, r) => sum + r.score, 0) / store.reps.length)
      : 0;

  const issueCount = new Map<string, number>();
  for (const rep of store.reps) {
    for (const cp of rep.checkpoints) {
      if (cp.status !== 'ok') {
        issueCount.set(cp.name, (issueCount.get(cp.name) ?? 0) + 1);
      }
    }
  }
  const topIssues = Array.from(issueCount.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([checkpoint, count]) => ({ checkpoint, count }));

  if (modelError) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-slate-950 p-6 text-center">
        <p className="text-lg text-red-400">{modelError}</p>
        <button
          onClick={retryLoad}
          className="mt-4 rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-500"
        >
          再試行
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-dvh flex-col bg-slate-950">
      {/* Hidden video element - always mounted so videoRef is available */}
      <video
        ref={videoRef}
        className="hidden"
        playsInline
        muted
      />

      {!cameraReady ? (
        <>
          <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3">
            <button onClick={handleBack} className="text-sm text-slate-400 hover:text-white">
              ← 戻る
            </button>
            <h1 className="text-lg font-semibold text-white">{EXERCISE_NAMES[exercise]}</h1>
          </div>
          <div className="flex flex-1 items-center justify-center">
            <CameraSetup error={cameraError} exercise={exercise} onStart={handleStart} onRetry={handleStart} />
          </div>
        </>
      ) : (
        <>
          {/* Top bar */}
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2">
            <button onClick={handleBack} className="text-sm text-slate-400 hover:text-white">
              ← 戻る
            </button>
            <h1 className="text-sm font-semibold text-white">{EXERCISE_NAMES[exercise]}</h1>
            <button
              onClick={handleEndSet}
              className="rounded-lg bg-red-600/80 px-4 py-1.5 text-sm font-medium text-white hover:bg-red-500"
            >
              セット終了
            </button>
          </div>

          {/* Camera area - ~70% */}
          <div className="relative flex-[7]">
            <CameraView
              videoRef={videoRef}
              landmarks={landmarks}
              jointStatuses={jointStatuses}
              isModelLoaded={isModelLoaded}
              isFrontCamera={isFrontCamera}
              onFlipCamera={flipCamera}
            />
          </div>

          {/* Feedback panel - ~30% */}
          <div className="flex flex-[3] flex-col gap-3 overflow-y-auto border-t border-slate-800 bg-slate-900 p-4">
            <div className="flex items-start justify-between">
              <FormScoreGauge score={store.currentScore} />
              <RepCounter count={store.repCount} />
            </div>
            <FormFeedback feedback={store.currentFeedback} />
          </div>

          {/* Set summary modal */}
          {showSummary && (
            <SetSummary
              avgScore={avgScore}
              totalReps={store.reps.length}
              topIssues={topIssues}
              onNewSet={handleNewSet}
              onEndWorkout={handleEndWorkout}
            />
          )}
        </>
      )}
    </div>
  );
}
