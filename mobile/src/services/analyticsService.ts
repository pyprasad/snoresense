/**
 * Analytics Service
 */

import apiClient from './apiClient';
import { WeeklyAnalytics, MonthlyAnalytics } from '../types';

class AnalyticsService {
  /**
   * Get weekly analytics
   */
  async getWeeklyAnalytics(): Promise<WeeklyAnalytics> {
    return apiClient.get('/analytics/weekly');
  }

  /**
   * Get monthly analytics
   */
  async getMonthlyAnalytics(): Promise<MonthlyAnalytics> {
    return apiClient.get('/analytics/monthly');
  }

  /**
   * Get progress over time
   */
  async getProgress(days: number = 30): Promise<{
    days: number;
    dataPoints: Array<{
      date: string;
      score?: number;
      snoreDuration?: number;
    }>;
  }> {
    return apiClient.get('/analytics/progress', { days });
  }
}

export default new AnalyticsService();
