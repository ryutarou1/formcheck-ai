import { ExerciseType, RepPhase } from './types';
import { PoseLandmarks } from '@/types/pose';
import { getSquatKneeAngle } from './squat-judge';
import { getDeadliftHipAngle } from './deadlift-judge';
import { getBenchElbowAngle } from './bench-judge';

const MIN_REP_DURATION_MS = 1500;

interface RepCounterState {
  phase: RepPhase;
  repCount: number;
  lastRepTime: number;
}

const stateMap = new Map<string, RepCounterState>();

export function resetRepCounter(id: string): void {
  stateMap.delete(id);
}

export function countRep(
  id: string,
  exercise: ExerciseType,
  landmarks: PoseLandmarks,
  timestamp: number
): { repCount: number; phase: RepPhase; newRep: boolean } {
  let state = stateMap.get(id);
  if (!state) {
    state = {
      phase: exercise === 'bench' ? 'lockout' : 'standing',
      repCount: 0,
      lastRepTime: timestamp,
    };
    stateMap.set(id, state);
  }

  let newRep = false;

  if (exercise === 'squat') {
    const kneeAngle = getSquatKneeAngle(landmarks);
    newRep = updateSquatPhase(state, kneeAngle, timestamp);
  } else if (exercise === 'deadlift') {
    const hipAngle = getDeadliftHipAngle(landmarks);
    newRep = updateDeadliftPhase(state, hipAngle, timestamp);
  } else if (exercise === 'bench') {
    const elbowAngle = getBenchElbowAngle(landmarks);
    newRep = updateBenchPhase(state, elbowAngle, timestamp);
  }

  return { repCount: state.repCount, phase: state.phase, newRep };
}

function updateSquatPhase(state: RepCounterState, kneeAngle: number, timestamp: number): boolean {
  let newRep = false;

  switch (state.phase) {
    case 'standing':
      if (kneeAngle < 110) state.phase = 'descending';
      break;
    case 'descending':
      if (kneeAngle < 95) state.phase = 'bottom';
      break;
    case 'bottom':
      if (kneeAngle > 100) state.phase = 'ascending';
      break;
    case 'ascending':
      if (kneeAngle > 160 && timestamp - state.lastRepTime >= MIN_REP_DURATION_MS) {
        state.phase = 'standing';
        state.repCount++;
        state.lastRepTime = timestamp;
        newRep = true;
      }
      break;
  }

  return newRep;
}

function updateDeadliftPhase(state: RepCounterState, hipAngle: number, timestamp: number): boolean {
  let newRep = false;

  switch (state.phase) {
    case 'standing':
      if (hipAngle < 140) state.phase = 'descending';
      break;
    case 'descending':
      if (hipAngle < 110) state.phase = 'bottom';
      break;
    case 'bottom':
      if (hipAngle > 120) state.phase = 'ascending';
      break;
    case 'ascending':
      if (hipAngle > 165 && timestamp - state.lastRepTime >= MIN_REP_DURATION_MS) {
        state.phase = 'standing';
        state.repCount++;
        state.lastRepTime = timestamp;
        newRep = true;
      }
      break;
  }

  return newRep;
}

function updateBenchPhase(state: RepCounterState, elbowAngle: number, timestamp: number): boolean {
  let newRep = false;

  switch (state.phase) {
    case 'lockout':
      if (elbowAngle < 140) state.phase = 'descending';
      break;
    case 'descending':
      if (elbowAngle < 100) state.phase = 'bottom';
      break;
    case 'bottom':
      if (elbowAngle > 110) state.phase = 'ascending';
      break;
    case 'ascending':
      if (elbowAngle > 160 && timestamp - state.lastRepTime >= MIN_REP_DURATION_MS) {
        state.phase = 'lockout';
        state.repCount++;
        state.lastRepTime = timestamp;
        newRep = true;
      }
      break;
  }

  return newRep;
}
