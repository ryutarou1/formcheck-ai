export type ExerciseType = 'squat' | 'deadlift' | 'bench';

export interface CheckpointResult {
  name: string;
  status: 'ok' | 'warn' | 'ng';
  value: number;
  feedback?: string;
}

export interface FormCheckResult {
  score: number;
  checkpoints: CheckpointResult[];
  feedback: string[];
  jointStatuses: { index: number; status: 'ok' | 'warn' | 'ng' | 'neutral' }[];
}

export type RepPhase = 'standing' | 'descending' | 'bottom' | 'ascending' | 'lockout';

export interface RepData {
  repNumber: number;
  formScore: number;
  durationMs: number;
  checkpoints: CheckpointResult[];
}

export interface SessionData {
  id?: number;
  exercise: ExerciseType;
  startedAt: Date;
  endedAt?: Date;
  totalReps: number;
  avgFormScore: number;
  topIssues: { checkpoint: string; count: number }[];
}
