import {
  Controller,
  Get,
  Post,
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
import { ExercisesService } from './exercises.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('exercises')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('exercises')
export class ExercisesController {
  constructor(private exercisesService: ExercisesService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all exercises',
    description: 'Returns the complete exercise library',
  })
  @ApiResponse({ status: 200, description: 'List of exercises' })
  async getAll() {
    return this.exercisesService.getAllExercises();
  }

  @Get('category/:category')
  @ApiOperation({ summary: 'Get exercises by category' })
  @ApiParam({ name: 'category', description: 'Exercise category' })
  @ApiResponse({ status: 200, description: 'Filtered exercises' })
  async getByCategory(@Param('category') category: string) {
    return this.exercisesService.getByCategory(category);
  }

  @Get('plans')
  @ApiOperation({
    summary: 'Get exercise plans',
    description: 'Returns all available exercise plans (e.g., 7-day, 14-day)',
  })
  @ApiResponse({ status: 200, description: 'List of plans' })
  async getPlans() {
    return this.exercisesService.getAllPlans();
  }

  @Get('plans/:id')
  @ApiOperation({ summary: 'Get specific exercise plan' })
  @ApiParam({ name: 'id', description: 'Plan ID' })
  @ApiResponse({ status: 200, description: 'Plan details' })
  async getPlan(@Param('id') id: string) {
    return this.exercisesService.getPlan(id);
  }

  @Post('complete')
  @ApiOperation({
    summary: 'Mark exercise as completed',
    description: 'Records exercise completion and updates progress',
  })
  @ApiResponse({ status: 201, description: 'Exercise completed' })
  async complete(
    @CurrentUser() user: any,
    @Body() body: { exerciseId: string; rating?: number; notes?: string },
  ) {
    return this.exercisesService.completeExercise(
      user.id,
      body.exerciseId,
      body.rating,
      body.notes,
    );
  }

  @Get('progress')
  @ApiOperation({ summary: 'Get user exercise progress' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Exercise progress history' })
  async getProgress(
    @CurrentUser() user: any,
    @Query('limit') limit?: number,
  ) {
    return this.exercisesService.getUserProgress(
      user.id,
      limit ? parseInt(limit.toString()) : 30,
    );
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get user exercise statistics' })
  @ApiResponse({ status: 200, description: 'Exercise stats' })
  async getStats(@CurrentUser() user: any) {
    return this.exercisesService.getUserStats(user.id);
  }
}
