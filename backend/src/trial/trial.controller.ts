import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { TrialService } from './trial.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('trial')
@Controller('trial')
export class TrialController {
  constructor(private trialService: TrialService) {}

  @UseGuards(JwtAuthGuard)
  @Get('status')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get user trial status',
    description:
      'Returns trial information including days remaining and subscription status',
  })
  @ApiResponse({ status: 200, description: 'Trial status' })
  async getStatus(@CurrentUser() user: any) {
    return this.trialService.getTrialStatus(user.id);
  }

  @Public()
  @Get('config')
  @ApiOperation({
    summary: 'Get trial configuration',
    description: 'Public endpoint to retrieve trial settings (duration, etc.)',
  })
  @ApiResponse({ status: 200, description: 'Trial configuration' })
  getConfig() {
    return this.trialService.getTrialConfiguration();
  }
}
