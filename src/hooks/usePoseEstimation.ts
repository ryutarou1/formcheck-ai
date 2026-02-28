'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { initPoseEngine, detectPose, destroyPoseEngine } from '@/lib/pose/PoseEngine';
import { PoseLandmarks } from '@/types/pose';

interface UsePoseEstimationReturn {
  landmarks: PoseLandmarks | null;
  isModelLoaded: boolean;
  modelError: string | null;
  startEstimation: (video: HTMLVideoElement) => void;
  stopEstimation: () => void;
  retryLoad: () => void;
}

export function usePoseEstimation(): UsePoseEstimationReturn {
  const [landmarks, setLandmarks] = useState<PoseLandmarks | null>(null);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isRunningRef = useRef(false);
  const noDetectionCountRef = useRef(0);
  const [loadTrigger, setLoadTrigger] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        await initPoseEngine();
        if (!cancelled) setIsModelLoaded(true);
      } catch {
        if (!cancelled) setModelError('AIモデルの読み込みに失敗しました。ページを再読み込みしてください。');
      }
    }

    load();

    return () => {
      cancelled = true;
      destroyPoseEngine();
    };
  }, [loadTrigger]);

  const startEstimation = useCallback((video: HTMLVideoElement) => {
    videoRef.current = video;
    isRunningRef.current = true;
    noDetectionCountRef.current = 0;

    function loop() {
      if (!isRunningRef.current || !videoRef.current) return;

      const vid = videoRef.current;
      if (vid.readyState >= 2) {
        const result = detectPose(vid, performance.now());
        if (result && result.landmarks && result.landmarks.length > 0) {
          setLandmarks(result.landmarks[0] as PoseLandmarks);
          noDetectionCountRef.current = 0;
        } else {
          noDetectionCountRef.current++;
          if (noDetectionCountRef.current > 10) {
            setLandmarks(null);
          }
        }
      }

      animationFrameRef.current = requestAnimationFrame(loop);
    }

    animationFrameRef.current = requestAnimationFrame(loop);
  }, []);

  const stopEstimation = useCallback(() => {
    isRunningRef.current = false;
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    setLandmarks(null);
  }, []);

  const retryLoad = useCallback(() => {
    setIsModelLoaded(false);
    setModelError(null);
    setLoadTrigger((n) => n + 1);
  }, []);

  useEffect(() => {
    return () => {
      isRunningRef.current = false;
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return {
    landmarks,
    isModelLoaded,
    modelError,
    startEstimation,
    stopEstimation,
    retryLoad,
  };
}
