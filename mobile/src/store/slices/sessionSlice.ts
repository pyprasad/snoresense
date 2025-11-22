/**
 * Session Redux Slice
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { SleepSession } from '../../types';
import sessionService from '../../services/sessionService';

interface SessionState {
  currentSession: SleepSession | null;
  isRecording: boolean;
  history: SleepSession[];
  isLoading: boolean;
  error: string | null;
}

const initialState: SessionState = {
  currentSession: null,
  isRecording: false,
  history: [],
  isLoading: false,
  error: null,
};

// Async Thunks
export const startSession = createAsyncThunk('session/start', async () => {
  return sessionService.startSession();
});

export const stopSession = createAsyncThunk(
  'session/stop',
  async (params: { sessionId: string; audioFileUrl?: string }) => {
    return sessionService.stopSession(params.sessionId, params.audioFileUrl);
  }
);

export const fetchSession = createAsyncThunk(
  'session/fetch',
  async (sessionId: string) => {
    return sessionService.getSession(sessionId);
  }
);

export const fetchHistory = createAsyncThunk('session/fetchHistory', async () => {
  const response = await sessionService.getHistory(30, 0);
  return response.sessions;
});

// Slice
const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    updateRecordingStatus: (state, action: PayloadAction<boolean>) => {
      state.isRecording = action.payload;
    },
    clearCurrentSession: (state) => {
      state.currentSession = null;
      state.isRecording = false;
    },
  },
  extraReducers: (builder) => {
    // Start Session
    builder.addCase(startSession.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(startSession.fulfilled, (state, action) => {
      state.isLoading = false;
      state.currentSession = action.payload as any;
      state.isRecording = true;
    });
    builder.addCase(startSession.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error.message || 'Failed to start session';
    });

    // Stop Session
    builder.addCase(stopSession.fulfilled, (state, action) => {
      state.currentSession = action.payload;
      state.isRecording = false;
    });

    // Fetch Session
    builder.addCase(fetchSession.fulfilled, (state, action) => {
      state.currentSession = action.payload;
    });

    // Fetch History
    builder.addCase(fetchHistory.fulfilled, (state, action) => {
      state.history = action.payload;
    });
  },
});

export const { updateRecordingStatus, clearCurrentSession } = sessionSlice.actions;
export default sessionSlice.reducer;
