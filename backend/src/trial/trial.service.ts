import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class TrialService {
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  /**
   * Get trial status for a user
   */
  async getTrialStatus(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        subscriptionStatus: true,
        trialStartDate: true,
        trialEndDate: true,
        subscriptionExpiresAt: true,
        subscriptionPlan: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const now = new Date();
    const isTrialActive =
      user.subscriptionStatus === 'FREE_TRIAL' &&
      user.trialEndDate &&
      user.trialEndDate > now;

    const daysRemaining = user.trialEndDate
      ? Math.max(
          0,
          Math.ceil(
            (user.trialEndDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
          ),
        )
      : 0;

    const trialDurationDays = parseInt(
      this.configService.get<string>('TRIAL_DURATION_DAYS', '30'),
    );

    return {
      status: user.subscriptionStatus,
      isTrialActive,
      trialStartDate: user.trialStartDate,
      trialEndDate: user.trialEndDate,
      daysRemaining,
      trialDurationDays,
      subscriptionPlan: user.subscriptionPlan,
      subscriptionExpiresAt: user.subscriptionExpiresAt,
    };
  }

  /**
   * Check if user has access to premium features
   */
  async hasPremiumAccess(userId: string): Promise<boolean> {
    const status = await this.getTrialStatus(userId);
    return (
      status.isTrialActive ||
      status.status === 'ACTIVE'
    );
  }

  /**
   * Get trial configuration
   */
  getTrialConfiguration() {
    return {
      durationDays: parseInt(
        this.configService.get<string>('TRIAL_DURATION_DAYS', '30'),
      ),
      description: 'Full access to all premium features during trial period',
    };
  }
}
