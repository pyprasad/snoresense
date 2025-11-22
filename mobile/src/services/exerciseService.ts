/**
 * Exercise Service
 */

import apiClient from './apiClient';
import { Exercise, ExercisePlan, ExerciseProgress } from '../types';

class ExerciseService {
  /**
   * Get all exercises
   */
  async getAllExercises(): Promise<Exercise[]> {
    return apiClient.get('/exercises');
  }

  /**
   * Get exercises by category
   */
  async getByCategory(category: string): Promise<Exercise[]> {
    return apiClient.get(`/exercises/category/${category}`);
  }

  /**
   * Get all exercise plans
   */
  async getAllPlans(): Promise<ExercisePlan[]> {
    return apiClient.get('/exercises/plans');
  }

  /**
   * Get specific plan
   */
  async getPlan(planId: string): Promise<ExercisePlan> {
    return apiClient.get(`/exercises/plans/${planId}`);
  }

  /**
   * Complete an exercise
   */
  async completeExercise(
    exerciseId: string,
    rating?: number,
    notes?: string
  ): Promise<ExerciseProgress> {
    return apiClient.post('/exercises/complete', {
      exerciseId,
      rating,
      notes,
    });
  }

  /**
   * Get user progress
   */
  async getProgress(limit: number = 30): Promise<ExerciseProgress[]> {
    return apiClient.get('/exercises/progress', { limit });
  }

  /**
   * Get user stats
   */
  async getStats(): Promise<{
    totalCompleted: number;
    completedThisWeek: number;
    completedThisMonth: number;
    currentStreak: number;
  }> {
    return apiClient.get('/exercises/stats');
  }
}

export default new ExerciseService();
