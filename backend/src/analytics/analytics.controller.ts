import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('weekly')
  @ApiOperation({
    summary: 'Get weekly analytics',
    description: 'Returns sleep data and trends for the past 7 days',
  })
  @ApiResponse({ status: 200, description: 'Weekly analytics data' })
  async getWeekly(@CurrentUser() user: any) {
    return this.analyticsService.getWeeklyAnalytics(user.id);
  }

  @Get('monthly')
  @ApiOperation({
    summary: 'Get monthly analytics',
    description: 'Returns comprehensive sleep analysis for the past 30 days',
  })
  @ApiResponse({ status: 200, description: 'Monthly analytics data' })
  async getMonthly(@CurrentUser() user: any) {
    return this.analyticsService.getMonthlyAnalytics(user.id);
  }

  @Get('progress')
  @ApiOperation({
    summary: 'Get progress over time',
    description: 'Returns sleep scores and metrics for a specified period',
  })
  @ApiQuery({ name: 'days', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Progress data' })
  async getProgress(
    @CurrentUser() user: any,
    @Query('days') days?: number,
  ) {
    return this.analyticsService.getProgress(
      user.id,
      days ? parseInt(days.toString()) : 30,
    );
  }
}
