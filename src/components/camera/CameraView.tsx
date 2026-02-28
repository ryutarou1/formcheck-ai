'use client';

import { useRef, useEffect, useMemo } from 'react';
import { PoseLandmarks, LANDMARK_INDEX } from '@/types/pose';
import { drawSkeleton } from '@/lib/pose/skeleton-renderer';

// 全身が映っているか判定するために必要なキーポイント
const REQUIRED_LANDMARKS = [
  LANDMARK_INDEX.LEFT_SHOULDER,
  LANDMARK_INDEX.RIGHT_SHOULDER,
  LANDMARK_INDEX.LEFT_HIP,
  LANDMARK_INDEX.RIGHT_HIP,
  LANDMARK_INDEX.LEFT_KNEE,
  LANDMARK_INDEX.RIGHT_KNEE,
  LANDMARK_INDEX.LEFT_ANKLE,
  LANDMARK_INDEX.RIGHT_ANKLE,
];

type BodyFrameStatus = 'ok' | 'warn' | 'ng' | 'none';

function checkBodyInFrame(landmarks: PoseLandmarks | null): { status: BodyFrameStatus; message: string } {
  if (!landmarks) return { status: 'none', message: 'カメラのフレーム内に入ってください' };

  const margin = 0.03; // 画面端からの余白
  let visibleCount = 0;
  let inFrameCount = 0;

  for (const idx of REQUIRED_LANDMARKS) {
    const lm = landmarks[idx];
    if (!lm) continue;

    const vis = lm.visibility ?? 0;
    if (vis > 0.5) visibleCount++;

    const inFrame = lm.x > margin && lm.x < (1 - margin) && lm.y > margin && lm.y < (1 - margin);
    if (vis > 0.5 && inFrame) inFrameCount++;
  }

  const total = REQUIRED_LANDMARKS.length;

  if (inFrameCount >= total - 1) {
    return { status: 'ok', message: '全身OK' };
  } else if (visibleCount >= total / 2) {
    return { status: 'warn', message: 'もう少し離れてください' };
  } else {
    return { status: 'ng', message: '全身が映るように離れてください' };
  }
}

interface CameraViewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  landmarks: PoseLandmarks | null;
  jointStatuses: { index: number; status: 'ok' | 'warn' | 'ng' | 'neutral' }[];
  isModelLoaded: boolean;
  isFrontCamera?: boolean;
  onFlipCamera?: () => void;
}

export default function CameraView({
  videoRef,
  landmarks,
  jointStatuses,
  isModelLoaded,
  isFrontCamera = true,
  onFlipCamera,
}: CameraViewProps) {
  const mirrorVideoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const landmarksRef = useRef(landmarks);
  const jointStatusesRef = useRef(jointStatuses);

  // 全身フレーム判定
  const bodyFrame = useMemo(() => checkBodyInFrame(landmarks), [landmarks]);

  // Mirror the hidden video's stream to the visible video element
  useEffect(() => {
    const srcVideo = videoRef.current;
    const mirrorVideo = mirrorVideoRef.current;
    if (srcVideo && mirrorVideo && srcVideo.srcObject) {
      mirrorVideo.srcObject = srcVideo.srcObject;
    }
  }, [videoRef, isModelLoaded]);

  // Sync props to refs in an effect
  useEffect(() => {
    landmarksRef.current = landmarks;
  }, [landmarks]);

  useEffect(() => {
    jointStatusesRef.current = jointStatuses;
  }, [jointStatuses]);

  useEffect(() => {
    function draw() {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (!canvas || !video) {
        animationRef.current = requestAnimationFrame(draw);
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        animationRef.current = requestAnimationFrame(draw);
        return;
      }

      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const currentLandmarks = landmarksRef.current;
      if (currentLandmarks) {
        const statusMap = new Map<number, 'ok' | 'warn' | 'ng' | 'neutral'>();
        for (const js of jointStatusesRef.current) {
          statusMap.set(js.index, js.status);
        }
        drawSkeleton(ctx, currentLandmarks, statusMap, canvas.width, canvas.height);
      }

      animationRef.current = requestAnimationFrame(draw);
    }

    animationRef.current = requestAnimationFrame(draw);
    return () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [videoRef]);

  const borderColor = {
    ok: 'border-green-500',
    warn: 'border-yellow-500',
    ng: 'border-red-500',
    none: 'border-transparent',
  }[bodyFrame.status];

  const badgeColor = {
    ok: 'bg-green-500/20 text-green-400',
    warn: 'bg-yellow-500/20 text-yellow-400',
    ng: 'bg-red-500/20 text-red-400',
    none: 'bg-yellow-500/20 text-yellow-400',
  }[bodyFrame.status];

  return (
    <div className={`relative h-full w-full overflow-hidden bg-black border-4 ${borderColor} transition-colors duration-300`}>
      <video
        ref={mirrorVideoRef}
        className="h-full w-full object-cover"
        playsInline
        muted
        autoPlay
        style={isFrontCamera ? { transform: 'scaleX(-1)' } : undefined}
      />
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={isFrontCamera ? { transform: 'scaleX(-1)' } : undefined}
      />
      {onFlipCamera && (
        <button
          onClick={onFlipCamera}
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-slate-800/70 text-white backdrop-blur-sm transition-colors hover:bg-slate-700/80"
          aria-label="カメラ切替"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" />
            <path d="M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5" />
            <circle cx="12" cy="12" r="3" />
            <path d="m18 22-3-3 3-3" />
            <path d="m6 2 3 3-3 3" />
          </svg>
        </button>
      )}
      {!isModelLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
            <p className="text-sm text-slate-300">AIモデルを読み込み中...</p>
          </div>
        </div>
      )}
      {isModelLoaded && bodyFrame.status !== 'ok' && (
        <div className="absolute bottom-4 left-0 right-0 text-center">
          <span className={`rounded-full px-4 py-2 text-sm font-medium ${badgeColor}`}>
            {bodyFrame.message}
          </span>
        </div>
      )}
      {isModelLoaded && bodyFrame.status === 'ok' && (
        <div className="absolute left-3 top-3">
          <span className="rounded-full bg-green-500/20 px-3 py-1 text-xs font-medium text-green-400">
            全身OK
          </span>
        </div>
      )}
    </div>
  );
}
