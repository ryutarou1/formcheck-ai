'use client';

import { useCallback, useRef, useEffect } from 'react';
import { useExerciseStore } from '@/stores/exercise-store';
import { PoseLandmarks } from '@/types/pose';
import { ExerciseType } from '@/lib/exercises/types';
import { judgeSquat } from '@/lib/exercises/squat-judge';
import { judgeDeadlift } from '@/lib/exercises/deadlift-judge';
import { judgeBench } from '@/lib/exercises/bench-judge';
import { countRep, resetRepCounter } from '@/lib/exercises/rep-counter';
import { db } from '@/lib/data/db';

interface UseExerciseSessionReturn {
  processFrame: (landmarks: PoseLandmarks) => void;
  startSession: () => void;
  endSet: () => Promise<void>;
}

export function useExerciseSession(exercise: ExerciseType): UseExerciseSessionReturn {
  const store = useExerciseStore();
  const repStartTimeRef = useRef<number>(0);
  const counterId = `session-${exercise}`;
  const scoresRef = useRef<number[]>([]);

  const judgeForm = useCallback(
    (landmarks: PoseLandmarks) => {
      switch (exercise) {
        case 'squat':
          return judgeSquat(landmarks);
        case 'deadlift':
          return judgeDeadlift(landmarks);
        case 'bench':
          return judgeBench(landmarks);
      }
    },
    [exercise]
  );

  const processFrame = useCallback(
    (landmarks: PoseLandmarks) => {
      const result = judgeForm(landmarks);
      store.updateFeedback(result.score, result.feedback);

      const { newRep } = countRep(counterId, exercise, landmarks, performance.now());
      if (newRep) {
        repStartTimeRef.current = performance.now();
        scoresRef.current.push(result.score);
        store.addRep(result.score, result.feedback, result.checkpoints);
      }
    },
    [judgeForm, exercise, counterId, store]
  );

  const startSession = useCallback(() => {
    resetRepCounter(counterId);
    scoresRef.current = [];
    repStartTimeRef.current = performance.now();
    store.startSession();
  }, [counterId, store]);

  const endSet = useCallback(async () => {
    const state = useExerciseStore.getState();

    const issueCount = new Map<string, number>();
    for (const rep of state.reps) {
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

    const avgScore =
      state.reps.length > 0
        ? Math.round(state.reps.reduce((sum, r) => sum + r.score, 0) / state.reps.length)
        : 0;

    try {
      const id = await db.sessions.add({
        exercise,
        startedAt: new Date(),
        endedAt: new Date(),
        totalReps: state.reps.length,
        avgFormScore: avgScore,
        topIssues,
      });

      for (const rep of state.reps) {
        await db.reps.add({
          sessionId: id as number,
          repNumber: rep.repNumber,
          formScore: rep.score,
          durationMs: 0,
          checkpoints: rep.checkpoints.map((c) => ({
            name: c.name,
            status: c.status,
            value: c.value,
          })),
        });
      }
    } catch {
      // IndexedDB may not be available in some environments
    }

    store.endSession();
  }, [exercise, store]);

  useEffect(() => {
    return () => {
      resetRepCounter(counterId);
    };
  }, [counterId]);

  return {
    processFrame,
    startSession,
    endSet,
  };
}
