import { PoseLandmarks, LANDMARK_INDEX } from '@/types/pose';
import { calculateAngle } from '@/lib/pose/angle-calculator';
import { FormCheckResult, CheckpointResult } from './types';

export function judgeSquat(landmarks: PoseLandmarks): FormCheckResult {
  const checkpoints: CheckpointResult[] = [];
  const feedback: string[] = [];
  let score = 100;

  const jointStatuses = new Map<number, 'ok' | 'warn' | 'ng' | 'neutral'>();

  // 1. Knee angle (depth) - Hip-Knee-Ankle
  const leftKneeAngle = calculateAngle(
    landmarks[LANDMARK_INDEX.LEFT_HIP],
    landmarks[LANDMARK_INDEX.LEFT_KNEE],
    landmarks[LANDMARK_INDEX.LEFT_ANKLE]
  );
  const rightKneeAngle = calculateAngle(
    landmarks[LANDMARK_INDEX.RIGHT_HIP],
    landmarks[LANDMARK_INDEX.RIGHT_KNEE],
    landmarks[LANDMARK_INDEX.RIGHT_ANKLE]
  );
  const kneeAngle = (leftKneeAngle + rightKneeAngle) / 2;

  let kneeStatus: 'ok' | 'warn' | 'ng';
  if (kneeAngle < 90) {
    kneeStatus = 'ok';
  } else if (kneeAngle <= 110) {
    kneeStatus = 'warn';
    score -= 15;
    feedback.push('もっと深く — 太ももが平行になるまで');
  } else {
    kneeStatus = 'ng';
    score -= 30;
    feedback.push('もっと深く — 太ももが平行になるまで');
  }
  checkpoints.push({ name: '膝の深さ', status: kneeStatus, value: kneeAngle, feedback: 'もっと深く — 太ももが平行になるまで' });
  jointStatuses.set(LANDMARK_INDEX.LEFT_KNEE, kneeStatus);
  jointStatuses.set(LANDMARK_INDEX.RIGHT_KNEE, kneeStatus);

  // 2. Back angle - Shoulder-Hip-Knee
  const leftBackAngle = calculateAngle(
    landmarks[LANDMARK_INDEX.LEFT_SHOULDER],
    landmarks[LANDMARK_INDEX.LEFT_HIP],
    landmarks[LANDMARK_INDEX.LEFT_KNEE]
  );
  const rightBackAngle = calculateAngle(
    landmarks[LANDMARK_INDEX.RIGHT_SHOULDER],
    landmarks[LANDMARK_INDEX.RIGHT_HIP],
    landmarks[LANDMARK_INDEX.RIGHT_KNEE]
  );
  const backAngle = (leftBackAngle + rightBackAngle) / 2;

  let backStatus: 'ok' | 'warn' | 'ng';
  if (backAngle >= 30 && backAngle <= 80) {
    backStatus = 'ok';
  } else if ((backAngle >= 20 && backAngle < 30) || (backAngle > 80 && backAngle <= 90)) {
    backStatus = 'warn';
    score -= 10;
    feedback.push('胸を張って');
  } else {
    backStatus = 'ng';
    score -= 25;
    feedback.push('胸を張って');
  }
  checkpoints.push({ name: '背中の角度', status: backStatus, value: backAngle, feedback: '胸を張って' });
  jointStatuses.set(LANDMARK_INDEX.LEFT_SHOULDER, backStatus);
  jointStatuses.set(LANDMARK_INDEX.RIGHT_SHOULDER, backStatus);
  jointStatuses.set(LANDMARK_INDEX.LEFT_HIP, backStatus);
  jointStatuses.set(LANDMARK_INDEX.RIGHT_HIP, backStatus);

  // 3. Knee cave - compare knee x vs ankle x
  const leftKneeCave = Math.abs(
    landmarks[LANDMARK_INDEX.LEFT_KNEE].x - landmarks[LANDMARK_INDEX.LEFT_ANKLE].x
  );
  const rightKneeCave = Math.abs(
    landmarks[LANDMARK_INDEX.RIGHT_KNEE].x - landmarks[LANDMARK_INDEX.RIGHT_ANKLE].x
  );
  const kneeCave = Math.max(leftKneeCave, rightKneeCave);

  let caveStatus: 'ok' | 'warn' | 'ng';
  if (kneeCave < 0.03) {
    caveStatus = 'ok';
  } else if (kneeCave <= 0.06) {
    caveStatus = 'warn';
    score -= 10;
    feedback.push('膝を外に押し出して');
  } else {
    caveStatus = 'ng';
    score -= 20;
    feedback.push('膝を外に押し出して');
  }
  checkpoints.push({ name: 'ニーケイブ', status: caveStatus, value: kneeCave, feedback: '膝を外に押し出して' });

  // Set ankle statuses
  jointStatuses.set(LANDMARK_INDEX.LEFT_ANKLE, 'neutral');
  jointStatuses.set(LANDMARK_INDEX.RIGHT_ANKLE, 'neutral');

  return {
    score: Math.max(0, score),
    checkpoints,
    feedback: [...new Set(feedback)],
    jointStatuses: Array.from(jointStatuses.entries()).map(([index, status]) => ({ index, status })),
  };
}

export function getSquatKneeAngle(landmarks: PoseLandmarks): number {
  const left = calculateAngle(
    landmarks[LANDMARK_INDEX.LEFT_HIP],
    landmarks[LANDMARK_INDEX.LEFT_KNEE],
    landmarks[LANDMARK_INDEX.LEFT_ANKLE]
  );
  const right = calculateAngle(
    landmarks[LANDMARK_INDEX.RIGHT_HIP],
    landmarks[LANDMARK_INDEX.RIGHT_KNEE],
    landmarks[LANDMARK_INDEX.RIGHT_ANKLE]
  );
  return (left + right) / 2;
}
