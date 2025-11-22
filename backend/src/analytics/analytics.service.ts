import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get weekly analytics
   */
  async getWeeklyAnalytics(userId: string) {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const sessions = await this.prisma.sleepSession.findMany({
      where: {
        userId,
        startTime: {
          gte: weekAgo,
        },
        status: 'COMPLETED',
      },
      include: {
        summary: true,
      },
      orderBy: {
        startTime: 'asc',
      },
    });

    if (sessions.length === 0) {
      return {
        period: 'weekly',
        sessions: [],
        averageSnoreScore: 0,
        totalSessions: 0,
        trend: 'neutral',
      };
    }

    const averageSnoreScore =
      sessions.reduce((sum, s) => sum + (s.snoreScore || 0), 0) /
      sessions.length;

    // Calculate trend (comparing first half vs second half)
    const midpoint = Math.floor(sessions.length / 2);
    const firstHalfAvg =
      sessions
        .slice(0, midpoint)
        .reduce((sum, s) => sum + (s.snoreScore || 0), 0) /
      (midpoint || 1);
    const secondHalfAvg =
      sessions
        .slice(midpoint)
        .reduce((sum, s) => sum + (s.snoreScore || 0), 0) /
      (sessions.length - midpoint || 1);

    let trend = 'neutral';
    if (secondHalfAvg > firstHalfAvg + 5) trend = 'improving';
    else if (secondHalfAvg < firstHalfAvg - 5) trend = 'declining';

    return {
      period: 'weekly',
      sessions: sessions.map((s) => ({
        date: s.startTime,
        snoreScore: s.snoreScore,
        totalSnores: s.summary?.totalSnores || 0,
        deepSleepMinutes: s.summary?.deepSleepMinutes || 0,
      })),
      averageSnoreScore: Math.round(averageSnoreScore),
      totalSessions: sessions.length,
      trend,
    };
  }

  /**
   * Get monthly analytics
   */
  async getMonthlyAnalytics(userId: string) {
    const now = new Date();
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const sessions = await this.prisma.sleepSession.findMany({
      where: {
        userId,
        startTime: {
          gte: monthAgo,
        },
        status: 'COMPLETED',
      },
      include: {
        summary: true,
        riskIndicators: true,
      },
      orderBy: {
        startTime: 'asc',
      },
    });

    if (sessions.length === 0) {
      return {
        period: 'monthly',
        totalSessions: 0,
        averageSnoreScore: 0,
        bestNight: null,
        worstNight: null,
        trends: {},
      };
    }

    const averageSnoreScore =
      sessions.reduce((sum, s) => sum + (s.snoreScore || 0), 0) /
      sessions.length;

    // Find best and worst nights
    const sortedByScore = [...sessions].sort(
      (a, b) => (b.snoreScore || 0) - (a.snoreScore || 0),
    );

    return {
      period: 'monthly',
      totalSessions: sessions.length,
      averageSnoreScore: Math.round(averageSnoreScore),
      bestNight: {
        date: sortedByScore[0].startTime,
        score: sortedByScore[0].snoreScore,
      },
      worstNight: {
        date: sortedByScore[sortedByScore.length - 1].startTime,
        score: sortedByScore[sortedByScore.length - 1].snoreScore,
      },
      trends: {
        averageDeepSleep: Math.round(
          sessions.reduce(
            (sum, s) => sum + (s.summary?.deepSleepMinutes || 0),
            0,
          ) / sessions.length,
        ),
        averageTotalSnores: Math.round(
          sessions.reduce(
            (sum, s) => sum + (s.summary?.totalSnores || 0),
            0,
          ) / sessions.length,
        ),
        riskIndicatorCount: sessions.reduce(
          (sum, s) => sum + (s.riskIndicators?.length || 0),
          0,
        ),
      },
    };
  }

  /**
   * Get progress over time
   */
  async getProgress(userId: string, days: number = 30) {
    const now = new Date();
    const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    const sessions = await this.prisma.sleepSession.findMany({
      where: {
        userId,
        startTime: {
          gte: startDate,
        },
        status: 'COMPLETED',
      },
      orderBy: {
        startTime: 'asc',
      },
      select: {
        startTime: true,
        snoreScore: true,
        snoreDuration: true,
      },
    });

    return {
      days,
      dataPoints: sessions.map((s) => ({
        date: s.startTime,
        score: s.snoreScore,
        snoreDuration: s.snoreDuration,
      })),
    };
  }
}
