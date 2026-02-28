import { create } from 'zustand';
import { ExerciseType, CheckpointResult } from '@/lib/exercises/types';

interface RepEntry {
  repNumber: number;
  score: number;
  feedback: string[];
  checkpoints: CheckpointResult[];
}

interface ExerciseState {
  exercise: ExerciseType | null;
  isActive: boolean;
  repCount: number;
  currentScore: number;
  currentFeedback: string[];
  reps: RepEntry[];

  setExercise: (ex: ExerciseType) => void;
  startSession: () => void;
  endSession: () => void;
  addRep: (score: number, feedback: string[], checkpoints: CheckpointResult[]) => void;
  updateFeedback: (score: number, feedback: string[]) => void;
}

export const useExerciseStore = create<ExerciseState>((set, get) => ({
  exercise: null,
  isActive: false,
  repCount: 0,
  currentScore: 100,
  currentFeedback: [],
  reps: [],

  setExercise: (ex) => set({ exercise: ex }),

  startSession: () =>
    set({
      isActive: true,
      repCount: 0,
      currentScore: 100,
      currentFeedback: [],
      reps: [],
    }),

  endSession: () => set({ isActive: false }),

  addRep: (score, feedback, checkpoints) => {
    const state = get();
    set({
      repCount: state.repCount + 1,
      reps: [
        ...state.reps,
        {
          repNumber: state.repCount + 1,
          score,
          feedback,
          checkpoints,
        },
      ],
    });
  },

  updateFeedback: (score, feedback) =>
    set({
      currentScore: score,
      currentFeedback: feedback,
    }),
}));
