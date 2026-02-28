import { ExerciseType } from '@/lib/exercises/types';

export interface SessionRecord {
  id?: number;
  exercise: ExerciseType;
  startedAt: Date;
  endedAt?: Date;
  totalReps: number;
  avgFormScore: number;
  topIssues: { checkpoint: string; count: number }[];
}

export interface RepRecord {
  id?: number;
  sessionId: number;
  repNumber: number;
  formScore: number;
  durationMs: number;
  checkpoints: { name: string; status: 'ok' | 'warn' | 'ng'; value: number }[];
}
