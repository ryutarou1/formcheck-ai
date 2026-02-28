import { PoseLandmarks, LANDMARK_INDEX } from '@/types/pose';
import { calculateAngle, midpoint } from '@/lib/pose/angle-calculator';
import { FormCheckResult, CheckpointResult } from './types';

export function judgeDeadlift(landmarks: PoseLandmarks): FormCheckResult {
  const checkpoints: CheckpointResult[] = [];
  const feedback: string[] = [];
  let score = 100;

  const jointStatuses = new Map<number, 'ok' | 'warn' | 'ng' | 'neutral'>();

  const shoulderMid = midpoint(
    landmarks[LANDMARK_INDEX.LEFT_SHOULDER],
    landmarks[LANDMARK_INDEX.RIGHT_SHOULDER]
  );
  const hipMid = midpoint(
    landmarks[LANDMARK_INDEX.LEFT_HIP],
    landmarks[LANDMARK_INDEX.RIGHT_HIP]
  );

  // 1. Back rounding - deviation from straight line
  const backDeviation = Math.abs(shoulderMid.x - hipMid.x);

  let backStatus: 'ok' | 'warn' | 'ng';
  if (backDeviation < 0.03) {
    backStatus = 'ok';
  } else if (backDeviation <= 0.06) {
    backStatus = 'warn';
    score -= 15;
    feedback.push('背中をまっすぐに保って');
  } else {
    backStatus = 'ng';
    score -= 30;
    feedback.push('背中をまっすぐに保って');
  }
  checkpoints.push({ name: '背中のまっすぐさ', status: backStatus, value: backDeviation, feedback: '背中をまっすぐに保って' });
  jointStatuses.set(LANDMARK_INDEX.LEFT_SHOULDER, backStatus);
  jointStatuses.set(LANDMARK_INDEX.RIGHT_SHOULDER, backStatus);

  // 2. Hip hinge - Shoulder-Hip-Knee angle
  const leftHipAngle = calculateAngle(
    landmarks[LANDMARK_INDEX.LEFT_SHOULDER],
    landmarks[LANDMARK_INDEX.LEFT_HIP],
    landmarks[LANDMARK_INDEX.LEFT_KNEE]
  );
  const rightHipAngle = calculateAngle(
    landmarks[LANDMARK_INDEX.RIGHT_SHOULDER],
    landmarks[LANDMARK_INDEX.RIGHT_HIP],
    landmarks[LANDMARK_INDEX.RIGHT_KNEE]
  );
  const hipAngle = (leftHipAngle + rightHipAngle) / 2;

  let hipStatus: 'ok' | 'warn' | 'ng';
  if (hipAngle >= 70 && hipAngle <= 110) {
    hipStatus = 'ok';
  } else if ((hipAngle >= 60 && hipAngle < 70) || (hipAngle > 110 && hipAngle <= 120)) {
    hipStatus = 'warn';
    score -= 10;
    feedback.push('股関節から折り曲げて');
  } else {
    hipStatus = 'ng';
    score -= 25;
    feedback.push('股関節から折り曲げて');
  }
  checkpoints.push({ name: 'ヒップヒンジ', status: hipStatus, value: hipAngle, feedback: '股関節から折り曲げて' });
  jointStatuses.set(LANDMARK_INDEX.LEFT_HIP, hipStatus);
  jointStatuses.set(LANDMARK_INDEX.RIGHT_HIP, hipStatus);

  // 3. Bar path - Wrist x vs Hip x
  const wristMid = midpoint(
    landmarks[LANDMARK_INDEX.LEFT_WRIST],
    landmarks[LANDMARK_INDEX.RIGHT_WRIST]
  );
  const barDrift = Math.abs(wristMid.x - hipMid.x);

  let barStatus: 'ok' | 'warn' | 'ng';
  if (barDrift < 0.05) {
    barStatus = 'ok';
  } else if (barDrift <= 0.10) {
    barStatus = 'warn';
    score -= 10;
    feedback.push('バーを体に近づけて');
  } else {
    barStatus = 'ng';
    score -= 20;
    feedback.push('バーを体に近づけて');
  }
  checkpoints.push({ name: 'バーの軌道', status: barStatus, value: barDrift, feedback: 'バーを体に近づけて' });
  jointStatuses.set(LANDMARK_INDEX.LEFT_WRIST, barStatus);
  jointStatuses.set(LANDMARK_INDEX.RIGHT_WRIST, barStatus);

  // 4. ロックアウト - Shoulder-Hip-Knee alignment
  const lockoutAngle = (leftHipAngle + rightHipAngle) / 2;
  let lockoutStatus: 'ok' | 'warn' | 'ng';
  if (lockoutAngle > 170) {
    lockoutStatus = 'ok';
  } else if (lockoutAngle >= 160) {
    lockoutStatus = 'warn';
    score -= 5;
    feedback.push('股関節を完全に伸ばして');
  } else {
    lockoutStatus = 'ng';
    // Don't penalize lockout during the lift
  }
  checkpoints.push({ name: 'ロックアウト', status: lockoutStatus, value: lockoutAngle, feedback: '股関節を完全に伸ばして' });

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

export function getDeadliftHipAngle(landmarks: PoseLandmarks): number {
  const left = calculateAngle(
    landmarks[LANDMARK_INDEX.LEFT_SHOULDER],
    landmarks[LANDMARK_INDEX.LEFT_HIP],
    landmarks[LANDMARK_INDEX.LEFT_KNEE]
  );
  const right = calculateAngle(
    landmarks[LANDMARK_INDEX.RIGHT_SHOULDER],
    landmarks[LANDMARK_INDEX.RIGHT_HIP],
    landmarks[LANDMARK_INDEX.RIGHT_KNEE]
  );
  return (left + right) / 2;
}
