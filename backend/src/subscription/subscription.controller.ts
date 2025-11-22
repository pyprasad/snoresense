import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SubscriptionService } from './subscription.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('subscription')
@Controller('subscription')
export class SubscriptionController {
  constructor(private subscriptionService: SubscriptionService) {}

  @UseGuards(JwtAuthGuard)
  @Get('status')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get subscription status' })
  @ApiResponse({ status: 200, description: 'Subscription status' })
  async getStatus(@CurrentUser() user: any) {
    return this.subscriptionService.getSubscriptionStatus(user.id);
  }

  @Public()
  @Get('pricing')
  @ApiOperation({ summary: 'Get subscription pricing' })
  @ApiResponse({ status: 200, description: 'Pricing information' })
  getPricing() {
    return this.subscriptionService.getPricing();
  }

  @UseGuards(JwtAuthGuard)
  @Post('activate')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Activate subscription after purchase',
    description: 'Called after successful Google Play purchase',
  })
  @ApiResponse({ status: 200, description: 'Subscription activated' })
  async activate(
    @CurrentUser() user: any,
    @Body() body: { plan: 'MONTHLY' | 'ANNUAL'; purchaseToken: string },
  ) {
    return this.subscriptionService.activateSubscription(
      user.id,
      body.plan,
      body.purchaseToken,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('cancel')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancel subscription' })
  @ApiResponse({ status: 200, description: 'Subscription cancelled' })
  async cancel(@CurrentUser() user: any) {
    return this.subscriptionService.cancelSubscription(user.id);
  }

  // TODO: Add webhook endpoint for Google Play notifications
  // @Public()
  // @Post('webhook')
  // async handleWebhook(@Body() payload: any) {
  //   // Verify webhook signature
  //   // Process subscription events (renewal, cancellation, etc.)
  // }
}
