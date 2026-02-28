import { PoseLandmarks, LANDMARK_INDEX } from '@/types/pose';
import { calculateAngle } from '@/lib/pose/angle-calculator';
import { FormCheckResult, CheckpointResult } from './types';

export function judgeBench(landmarks: PoseLandmarks): FormCheckResult {
  const checkpoints: CheckpointResult[] = [];
  const feedback: string[] = [];
  let score = 100;

  const jointStatuses = new Map<number, 'ok' | 'warn' | 'ng' | 'neutral'>();

  // 1. Elbow angle - Shoulder-Elbow-Wrist
  const leftElbowAngle = calculateAngle(
    landmarks[LANDMARK_INDEX.LEFT_SHOULDER],
    landmarks[LANDMARK_INDEX.LEFT_ELBOW],
    landmarks[LANDMARK_INDEX.LEFT_WRIST]
  );
  const rightElbowAngle = calculateAngle(
    landmarks[LANDMARK_INDEX.RIGHT_SHOULDER],
    landmarks[LANDMARK_INDEX.RIGHT_ELBOW],
    landmarks[LANDMARK_INDEX.RIGHT_WRIST]
  );
  const elbowAngle = (leftElbowAngle + rightElbowAngle) / 2;

  let elbowStatus: 'ok' | 'warn' | 'ng';
  if (elbowAngle >= 75 && elbowAngle <= 95) {
    elbowStatus = 'ok';
  } else if ((elbowAngle >= 60 && elbowAngle < 75) || (elbowAngle > 95 && elbowAngle <= 110)) {
    elbowStatus = 'warn';
    score -= 15;
    feedback.push('バーを適切な深さまでコントロール');
  } else {
    elbowStatus = 'ng';
    score -= 30;
    feedback.push('バーを適切な深さまでコントロール');
  }
  checkpoints.push({ name: '肘の角度', status: elbowStatus, value: elbowAngle, feedback: 'バーを適切な深さまでコントロール' });
  jointStatuses.set(LANDMARK_INDEX.LEFT_ELBOW, elbowStatus);
  jointStatuses.set(LANDMARK_INDEX.RIGHT_ELBOW, elbowStatus);

  // 2. Elbow flare - Upper arm vs torso angle
  // Approximated by Shoulder-Elbow vs Shoulder-Hip angle
  const leftFlareAngle = calculateAngle(
    landmarks[LANDMARK_INDEX.LEFT_ELBOW],
    landmarks[LANDMARK_INDEX.LEFT_SHOULDER],
    landmarks[LANDMARK_INDEX.LEFT_HIP]
  );
  const rightFlareAngle = calculateAngle(
    landmarks[LANDMARK_INDEX.RIGHT_ELBOW],
    landmarks[LANDMARK_INDEX.RIGHT_SHOULDER],
    landmarks[LANDMARK_INDEX.RIGHT_HIP]
  );
  const flareAngle = (leftFlareAngle + rightFlareAngle) / 2;

  let flareStatus: 'ok' | 'warn' | 'ng';
  if (flareAngle >= 45 && flareAngle <= 75) {
    flareStatus = 'ok';
  } else if (flareAngle > 75 && flareAngle <= 85) {
    flareStatus = 'warn';
    score -= 10;
    feedback.push('肘を締めて');
  } else if (flareAngle > 85) {
    flareStatus = 'ng';
    score -= 20;
    feedback.push('肘を締めて');
  } else {
    flareStatus = 'ok';
  }
  checkpoints.push({ name: '肘のフレア', status: flareStatus, value: flareAngle, feedback: '肘を締めて' });
  jointStatuses.set(LANDMARK_INDEX.LEFT_SHOULDER, flareStatus);
  jointStatuses.set(LANDMARK_INDEX.RIGHT_SHOULDER, flareStatus);

  // 3. 左右対称性 - Left/right wrist y difference
  const wristYDiff = Math.abs(
    landmarks[LANDMARK_INDEX.LEFT_WRIST].y - landmarks[LANDMARK_INDEX.RIGHT_WRIST].y
  );

  let symStatus: 'ok' | 'warn' | 'ng';
  if (wristYDiff < 0.03) {
    symStatus = 'ok';
  } else if (wristYDiff <= 0.05) {
    symStatus = 'warn';
    score -= 10;
    feedback.push('左右均等に押し上げて');
  } else {
    symStatus = 'ng';
    score -= 20;
    feedback.push('左右均等に押し上げて');
  }
  checkpoints.push({ name: '左右対称性', status: symStatus, value: wristYDiff, feedback: '左右均等に押し上げて' });
  jointStatuses.set(LANDMARK_INDEX.LEFT_WRIST, symStatus);
  jointStatuses.set(LANDMARK_INDEX.RIGHT_WRIST, symStatus);

  // Set remaining joints
  jointStatuses.set(LANDMARK_INDEX.LEFT_HIP, 'neutral');
  jointStatuses.set(LANDMARK_INDEX.RIGHT_HIP, 'neutral');
  jointStatuses.set(LANDMARK_INDEX.LEFT_KNEE, 'neutral');
  jointStatuses.set(LANDMARK_INDEX.RIGHT_KNEE, 'neutral');
  jointStatuses.set(LANDMARK_INDEX.LEFT_ANKLE, 'neutral');
  jointStatuses.set(LANDMARK_INDEX.RIGHT_ANKLE, 'neutral');

  return {
    score: Math.max(0, score),
    checkpoints,
    feedback: [...new Set(feedback)],
    jointStatuses: Array.from(jointStatuses.entries()).map(([index, status]) => ({ index, status })),
  };
}

export function getBenchElbowAngle(landmarks: PoseLandmarks): number {
  const left = calculateAngle(
    landmarks[LANDMARK_INDEX.LEFT_SHOULDER],
    landmarks[LANDMARK_INDEX.LEFT_ELBOW],
    landmarks[LANDMARK_INDEX.LEFT_WRIST]
  );
  const right = calculateAngle(
    landmarks[LANDMARK_INDEX.RIGHT_SHOULDER],
    landmarks[LANDMARK_INDEX.RIGHT_ELBOW],
    landmarks[LANDMARK_INDEX.RIGHT_WRIST]
  );
  return (left + right) / 2;
}
