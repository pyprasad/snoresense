/**
 * Exercise Redux Slice
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { Exercise, ExercisePlan } from '../../types';
import exerciseService from '../../services/exerciseService';

interface ExerciseState {
  exercises: Exercise[];
  plans: ExercisePlan[];
  stats: {
    totalCompleted: number;
    completedThisWeek: number;
    completedThisMonth: number;
    currentStreak: number;
  };
  isLoading: boolean;
  error: string | null;
}

const initialState: ExerciseState = {
  exercises: [],
  plans: [],
  stats: {
    totalCompleted: 0,
    completedThisWeek: 0,
    completedThisMonth: 0,
    currentStreak: 0,
  },
  isLoading: false,
  error: null,
};

// Async Thunks
export const fetchExercises = createAsyncThunk('exercise/fetchAll', async () => {
  return exerciseService.getAllExercises();
});

export const fetchPlans = createAsyncThunk('exercise/fetchPlans', async () => {
  return exerciseService.getAllPlans();
});

export const fetchStats = createAsyncThunk('exercise/fetchStats', async () => {
  return exerciseService.getStats();
});

export const completeExercise = createAsyncThunk(
  'exercise/complete',
  async (params: { exerciseId: string; rating?: number }) => {
    return exerciseService.completeExercise(params.exerciseId, params.rating);
  }
);

// Slice
const exerciseSlice = createSlice({
  name: 'exercise',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // Fetch Exercises
    builder.addCase(fetchExercises.fulfilled, (state, action) => {
      state.exercises = action.payload;
    });

    // Fetch Plans
    builder.addCase(fetchPlans.fulfilled, (state, action) => {
      state.plans = action.payload;
    });

    // Fetch Stats
    builder.addCase(fetchStats.fulfilled, (state, action) => {
      state.stats = action.payload;
    });

    // Complete Exercise
    builder.addCase(completeExercise.fulfilled, (state) => {
      state.stats.totalCompleted += 1;
      state.stats.completedThisWeek += 1;
    });
  },
});

export default exerciseSlice.reducer;
