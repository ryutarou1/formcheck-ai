import { PoseLandmarks, LANDMARK_INDEX } from '@/types/pose';

type JointStatusMap = Map<number, 'ok' | 'warn' | 'ng' | 'neutral'>;

const CONNECTIONS: [number, number][] = [
  // Left arm
  [LANDMARK_INDEX.LEFT_SHOULDER, LANDMARK_INDEX.LEFT_ELBOW],
  [LANDMARK_INDEX.LEFT_ELBOW, LANDMARK_INDEX.LEFT_WRIST],
  // Right arm
  [LANDMARK_INDEX.RIGHT_SHOULDER, LANDMARK_INDEX.RIGHT_ELBOW],
  [LANDMARK_INDEX.RIGHT_ELBOW, LANDMARK_INDEX.RIGHT_WRIST],
  // Left leg
  [LANDMARK_INDEX.LEFT_SHOULDER, LANDMARK_INDEX.LEFT_HIP],
  [LANDMARK_INDEX.LEFT_HIP, LANDMARK_INDEX.LEFT_KNEE],
  [LANDMARK_INDEX.LEFT_KNEE, LANDMARK_INDEX.LEFT_ANKLE],
  // Right leg
  [LANDMARK_INDEX.RIGHT_SHOULDER, LANDMARK_INDEX.RIGHT_HIP],
  [LANDMARK_INDEX.RIGHT_HIP, LANDMARK_INDEX.RIGHT_KNEE],
  [LANDMARK_INDEX.RIGHT_KNEE, LANDMARK_INDEX.RIGHT_ANKLE],
  // Cross connections
  [LANDMARK_INDEX.LEFT_SHOULDER, LANDMARK_INDEX.RIGHT_SHOULDER],
  [LANDMARK_INDEX.LEFT_HIP, LANDMARK_INDEX.RIGHT_HIP],
];

const STATUS_COLORS: Record<string, string> = {
  ok: '#22c55e',
  warn: '#eab308',
  ng: '#ef4444',
  neutral: '#ffffff',
};

export function drawSkeleton(
  ctx: CanvasRenderingContext2D,
  landmarks: PoseLandmarks,
  jointStatuses: JointStatusMap,
  width: number,
  height: number
): void {
  // Draw connections
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = 3;

  for (const [startIdx, endIdx] of CONNECTIONS) {
    const start = landmarks[startIdx];
    const end = landmarks[endIdx];
    if (!start || !end) continue;
    if ((start.visibility ?? 0) < 0.5 || (end.visibility ?? 0) < 0.5) continue;

    ctx.beginPath();
    ctx.moveTo(start.x * width, start.y * height);
    ctx.lineTo(end.x * width, end.y * height);
    ctx.stroke();
  }

  // Draw joints
  const relevantIndices = Object.values(LANDMARK_INDEX);
  for (const idx of relevantIndices) {
    const lm = landmarks[idx];
    if (!lm || (lm.visibility ?? 0) < 0.5) continue;

    const status = jointStatuses.get(idx) ?? 'neutral';
    ctx.fillStyle = STATUS_COLORS[status];
    ctx.beginPath();
    ctx.arc(lm.x * width, lm.y * height, 6, 0, 2 * Math.PI);
    ctx.fill();
  }
}
