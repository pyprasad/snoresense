import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { SubscriptionPlan, SubscriptionStatus } from '@prisma/client';

/**
 * Subscription Service
 *
 * Handles subscription management and Google Play Billing integration
 *
 * TODO for production:
 * - Integrate with Google Play Billing API
 * - Implement webhook handler for purchase verification
 * - Add subscription renewal logic
 * - Implement grace periods and retry logic
 */
@Injectable()
export class SubscriptionService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get user's subscription status
   */
  async getSubscriptionStatus(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        subscriptionStatus: true,
        subscriptionPlan: true,
        subscriptionExpiresAt: true,
        trialEndDate: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const now = new Date();
    const isActive =
      user.subscriptionStatus === 'ACTIVE' ||
      (user.subscriptionStatus === 'FREE_TRIAL' &&
        user.trialEndDate &&
        user.trialEndDate > now);

    return {
      status: user.subscriptionStatus,
      plan: user.subscriptionPlan,
      expiresAt: user.subscriptionExpiresAt,
      isActive,
    };
  }

  /**
   * Activate subscription (called after successful purchase)
   * TODO: Integrate with Google Play Billing verification
   */
  async activateSubscription(
    userId: string,
    plan: SubscriptionPlan,
    purchaseToken: string,
  ) {
    // TODO: Verify purchase token with Google Play API
    // const isValid = await this.verifyGooglePlayPurchase(purchaseToken);
    // if (!isValid) throw new Error('Invalid purchase');

    const expiresAt = new Date();
    if (plan === 'MONTHLY') {
      expiresAt.setMonth(expiresAt.getMonth() + 1);
    } else if (plan === 'ANNUAL') {
      expiresAt.setFullYear(expiresAt.getFullYear() + 1);
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        subscriptionStatus: 'ACTIVE',
        subscriptionPlan: plan,
        subscriptionExpiresAt: expiresAt,
      },
    });

    return {
      success: true,
      plan,
      expiresAt,
    };
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(userId: string) {
    // Note: Subscription remains active until expiration date
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        subscriptionStatus: 'CANCELLED',
      },
    });

    return {
      success: true,
      message: 'Subscription will remain active until expiration date',
    };
  }

  /**
   * Handle subscription renewal (called via webhook)
   * TODO: Implement Google Play webhook handler
   */
  async handleRenewal(userId: string, newExpirationDate: Date) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        subscriptionStatus: 'ACTIVE',
        subscriptionExpiresAt: newExpirationDate,
      },
    });
  }

  /**
   * Handle subscription expiration (run via cron job)
   */
  async handleExpiration(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        subscriptionStatus: 'EXPIRED',
      },
    });
  }

  /**
   * Get subscription pricing
   */
  getPricing() {
    return {
      monthly: {
        price: 9.99,
        currency: 'USD',
        interval: 'month',
        productId: 'snoresense_premium_monthly',
      },
      annual: {
        price: 79.99,
        currency: 'USD',
        interval: 'year',
        savings: '33%',
        productId: 'snoresense_premium_annual',
      },
    };
  }
}
