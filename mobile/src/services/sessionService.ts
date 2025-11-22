/**
 * Session Service
 * Handles sleep session management
 */

import apiClient from './apiClient';
import { SleepSession } from '../types';

class SessionService {
  /**
   * Start a new sleep session
   */
  async startSession(notes?: string): Promise<{ id: string; startTime: string; status: string }> {
    return apiClient.post('/sessions/start', { notes });
  }

  /**
   * Stop a session
   */
  async stopSession(
    sessionId: string,
    audioFileUrl?: string,
    audioFileSize?: number
  ): Promise<SleepSession> {
    return apiClient.post(`/sessions/${sessionId}/stop`, {
      audioFileUrl,
      audioFileSize,
    });
  }

  /**
   * Get session details
   */
  async getSession(sessionId: string): Promise<SleepSession> {
    return apiClient.get(`/sessions/${sessionId}`);
  }

  /**
   * Get session history
   */
  async getHistory(limit: number = 30, offset: number = 0): Promise<{
    sessions: SleepSession[];
    total: number;
    limit: number;
    offset: number;
  }> {
    return apiClient.get('/sessions', { limit, offset });
  }

  /**
   * Delete a session
   */
  async deleteSession(sessionId: string): Promise<void> {
    return apiClient.delete(`/sessions/${sessionId}`);
  }
}

export default new SessionService();
