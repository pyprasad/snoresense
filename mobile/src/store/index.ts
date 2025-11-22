/**
 * Redux Store Configuration
 */

import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import sessionReducer from './slices/sessionSlice';
import trialReducer from './slices/trialSlice';
import exerciseReducer from './slices/exerciseSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    session: sessionReducer,
    trial: trialReducer,
    exercise: exerciseReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: ['session/updateRecordingStatus'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
