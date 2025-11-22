import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class ExercisesService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get all exercises
   */
  async getAllExercises() {
    return this.prisma.exercise.findMany({
      where: { isActive: true },
      orderBy: { category: 'asc' },
    });
  }

  /**
   * Get exercise by ID
   */
  async getExercise(id: string) {
    return this.prisma.exercise.findUnique({
      where: { id },
    });
  }

  /**
   * Get exercises by category
   */
  async getByCategory(category: string) {
    return this.prisma.exercise.findMany({
      where: {
        category: category as any,
        isActive: true,
      },
    });
  }

  /**
   * Get all exercise plans
   */
  async getAllPlans() {
    return this.prisma.exercisePlan.findMany({
      where: { isActive: true },
      include: {
        exercises: {
          include: {
            exercise: true,
          },
          orderBy: [{ day: 'asc' }, { order: 'asc' }],
        },
      },
    });
  }

  /**
   * Get specific plan
   */
  async getPlan(id: string) {
    return this.prisma.exercisePlan.findUnique({
      where: { id },
      include: {
        exercises: {
          include: {
            exercise: true,
          },
          orderBy: [{ day: 'asc' }, { order: 'asc' }],
        },
      },
    });
  }

  /**
   * Record exercise completion
   */
  async completeExercise(
    userId: string,
    exerciseId: string,
    rating?: number,
    notes?: string,
  ) {
    return this.prisma.exerciseProgress.create({
      data: {
        userId,
        exerciseId,
        rating,
        notes,
      },
    });
  }

  /**
   * Get user's exercise progress
   */
  async getUserProgress(userId: string, limit: number = 30) {
    return this.prisma.exerciseProgress.findMany({
      where: { userId },
      include: {
        exercise: true,
      },
      orderBy: {
        completedAt: 'desc',
      },
      take: limit,
    });
  }

  /**
   * Get exercise stats for user
   */
  async getUserStats(userId: string) {
    const totalCompleted = await this.prisma.exerciseProgress.count({
      where: { userId },
    });

    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const completedThisWeek = await this.prisma.exerciseProgress.count({
      where: {
        userId,
        completedAt: {
          gte: last7Days,
        },
      },
    });

    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);

    const completedThisMonth = await this.prisma.exerciseProgress.count({
      where: {
        userId,
        completedAt: {
          gte: last30Days,
        },
      },
    });

    // Calculate streak
    const streak = await this.calculateStreak(userId);

    return {
      totalCompleted,
      completedThisWeek,
      completedThisMonth,
      currentStreak: streak,
    };
  }

  /**
   * Calculate exercise streak (consecutive days)
   */
  private async calculateStreak(userId: string): Promise<number> {
    const progress = await this.prisma.exerciseProgress.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
      select: { completedAt: true },
    });

    if (progress.length === 0) return 0;

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    const dates = new Set(
      progress.map((p) => {
        const date = new Date(p.completedAt);
        date.setHours(0, 0, 0, 0);
        return date.getTime();
      }),
    );

    while (dates.has(currentDate.getTime())) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    }

    return streak;
  }
}
