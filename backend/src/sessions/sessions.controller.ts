import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { SessionsService } from './sessions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { StartSessionDto } from './dto/start-session.dto';
import { StopSessionDto } from './dto/stop-session.dto';

@ApiTags('sessions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('sessions')
export class SessionsController {
  constructor(private sessionsService: SessionsService) {}

  @Post('start')
  @ApiOperation({
    summary: 'Start a new sleep monitoring session',
    description:
      'Initiates a new recording session. Only one active session per user is allowed.',
  })
  @ApiResponse({ status: 201, description: 'Session started successfully' })
  @ApiResponse({
    status: 400,
    description: 'User already has an active session',
  })
  async startSession(
    @CurrentUser() user: any,
    @Body() dto: StartSessionDto,
  ) {
    return this.sessionsService.startSession(user.id, dto);
  }

  @Post(':id/stop')
  @ApiOperation({
    summary: 'Stop a recording session',
    description:
      'Ends the session and triggers ML analysis in the background',
  })
  @ApiParam({ name: 'id', description: 'Session ID' })
  @ApiResponse({ status: 200, description: 'Session stopped successfully' })
  @ApiResponse({ status: 404, description: 'Active session not found' })
  async stopSession(
    @CurrentUser() user: any,
    @Param('id') sessionId: string,
    @Body() dto: StopSessionDto,
  ) {
    return this.sessionsService.stopSession(user.id, sessionId, dto);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get session details',
    description:
      'Retrieves full session data including snore events, sleep stages, and risk indicators',
  })
  @ApiParam({ name: 'id', description: 'Session ID' })
  @ApiResponse({ status: 200, description: 'Session details' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  async getSession(@CurrentUser() user: any, @Param('id') sessionId: string) {
    return this.sessionsService.getSession(user.id, sessionId);
  }

  @Get()
  @ApiOperation({
    summary: 'Get session history',
    description: 'Retrieves paginated list of user sessions',
  })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Session history' })
  async getHistory(
    @CurrentUser() user: any,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return this.sessionsService.getHistory(
      user.id,
      limit ? parseInt(limit.toString()) : 30,
      offset ? parseInt(offset.toString()) : 0,
    );
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete a session',
    description: 'Permanently deletes a session and all associated data',
  })
  @ApiParam({ name: 'id', description: 'Session ID' })
  @ApiResponse({ status: 200, description: 'Session deleted successfully' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  async deleteSession(
    @CurrentUser() user: any,
    @Param('id') sessionId: string,
  ) {
    await this.sessionsService.deleteSession(user.id, sessionId);
    return { message: 'Session deleted successfully' };
  }
}
