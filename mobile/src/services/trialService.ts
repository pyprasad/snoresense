/**
 * Trial Service
 * Handles trial and subscription status
 */

import apiClient from './apiClient';
import { TrialStatus } from '../types';

class TrialService {
  /**
   * Get trial status
   */
  async getTrialStatus(): Promise<TrialStatus> {
    return apiClient.get('/trial/status');
  }

  /**
   * Get trial configuration
   */
  async getTrialConfig(): Promise<{
    durationDays: number;
    description: string;
  }> {
    return apiClient.get('/trial/config');
  }

  /**
   * Check if user has premium access
   */
  async hasPremiumAccess(): Promise<boolean> {
    const status = await this.getTrialStatus();
    return status.isTrialActive || status.status === 'ACTIVE';
  }
}

export default new TrialService();
