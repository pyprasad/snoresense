/**
 * Trial Redux Slice
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { TrialStatus } from '../../types';
import trialService from '../../services/trialService';

interface TrialState extends TrialStatus {
  isLoading: boolean;
  error: string | null;
}

const initialState: TrialState = {
  status: 'FREE_TRIAL' as any,
  isTrialActive: false,
  daysRemaining: 0,
  trialDurationDays: 30,
  isLoading: false,
  error: null,
};

// Async Thunks
export const fetchTrialStatus = createAsyncThunk('trial/fetchStatus', async () => {
  return trialService.getTrialStatus();
});

// Slice
const trialSlice = createSlice({
  name: 'trial',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchTrialStatus.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchTrialStatus.fulfilled, (state, action) => {
      state.isLoading = false;
      Object.assign(state, action.payload);
    });
    builder.addCase(fetchTrialStatus.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error.message || 'Failed to fetch trial status';
    });
  },
});

export default trialSlice.reducer;
