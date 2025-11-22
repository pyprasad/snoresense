import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { AnalysisService } from '../ml-analysis/analysis.service';
import { StartSessionDto } from './dto/start-session.dto';
import { StopSessionDto } from './dto/stop-session.dto';

@Injectable()
export class SessionsService {
  constructor(
    private prisma: PrismaService,
    private analysisService: AnalysisService,
  ) {}

  /**
   * Start a new sleep monitoring session
   */
  async startSession(userId: string, dto: StartSessionDto) {
    // Check if user has an active session
    const activeSession = await this.prisma.sleepSession.findFirst({
      where: {
        userId,
        status: 'RECORDING',
      },
    });

    if (activeSession) {
      throw new BadRequestException(
        'You already have an active recording session',
      );
    }

    const session = await this.prisma.sleepSession.create({
      data: {
        userId,
        startTime: new Date(),
        status: 'RECORDING',
      },
    });

    return {
      id: session.id,
      startTime: session.startTime,
      status: session.status,
    };
  }

  /**
   * Stop a sleep monitoring session and trigger analysis
   */
  async stopSession(userId: string, sessionId: string, dto: StopSessionDto) {
    const session = await this.prisma.sleepSession.findFirst({
      where: {
        id: sessionId,
        userId,
        status: 'RECORDING',
      },
    });

    if (!session) {
      throw new NotFoundException('Active session not found');
    }

    const endTime = new Date();
    const totalDuration = Math.floor(
      (endTime.getTime() - session.startTime.getTime()) / 1000,
    );

    // Update session with end time and audio file reference
    const updatedSession = await this.prisma.sleepSession.update({
      where: { id: sessionId },
      data: {
        endTime,
        totalDuration,
        audioFileUrl: dto.audioFileUrl,
        audioFileSize: dto.audioFileSize,
        status: 'PROCESSING',
      },
    });

    // Trigger analysis asynchronously
    // In production, this would be a background job (Bull, BullMQ, etc.)
    this.processSessionAnalysis(sessionId).catch((error) => {
      console.error('Error processing session analysis:', error);
    });

    return {
      id: updatedSession.id,
      startTime: updatedSession.startTime,
      endTime: updatedSession.endTime,
      totalDuration: updatedSession.totalDuration,
      status: updatedSession.status,
    };
  }

  /**
   * Get session details with full analysis
   */
  async getSession(userId: string, sessionId: string) {
    const session = await this.prisma.sleepSession.findFirst({
      where: {
        id: sessionId,
        userId,
      },
      include: {
        snoreEvents: {
          orderBy: { timestamp: 'asc' },
        },
        sleepStages: {
          orderBy: { startTime: 'asc' },
        },
        riskIndicators: true,
        summary: true,
      },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return session;
  }

  /**
   * Get user's session history
   */
  async getHistory(
    userId: string,
    limit: number = 30,
    offset: number = 0,
  ) {
    const [sessions, total] = await Promise.all([
      this.prisma.sleepSession.findMany({
        where: { userId },
        orderBy: { startTime: 'desc' },
        take: limit,
        skip: offset,
        include: {
          summary: true,
        },
      }),
      this.prisma.sleepSession.count({
        where: { userId },
      }),
    ]);

    return {
      sessions,
      total,
      limit,
      offset,
    };
  }

  /**
   * Delete a session
   */
  async deleteSession(userId: string, sessionId: string) {
    const session = await this.prisma.sleepSession.findFirst({
      where: {
        id: sessionId,
        userId,
      },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    await this.prisma.sleepSession.delete({
      where: { id: sessionId },
    });

    // TODO: Also delete audio file from storage if exists
  }

  /**
   * Process session analysis (called asynchronously after session ends)
   */
  private async processSessionAnalysis(sessionId: string) {
    try {
      const session = await this.prisma.sleepSession.findUnique({
        where: { id: sessionId },
      });

      if (!session) {
        throw new Error('Session not found');
      }

      // Perform ML analysis
      const analysis = await this.analysisService.analyzeSession(
        sessionId,
        session.audioFileUrl,
      );

      // Calculate total snore duration
      const snoreDuration = analysis.snoreEvents.reduce(
        (sum, event) => sum + event.duration,
        0,
      );

      // Update session with analysis results
      await this.prisma.sleepSession.update({
        where: { id: sessionId },
        data: {
          snoreDuration,
          snoreScore: analysis.snoreScore,
          analyzedAt: new Date(),
          analysisVersion: '1.0.0', // Track which model version was used
          status: 'COMPLETED',
        },
      });

      console.log(`✅ Session ${sessionId} analysis completed`);
    } catch (error) {
      console.error(`❌ Session ${sessionId} analysis failed:`, error);

      // Mark session as failed
      await this.prisma.sleepSession.update({
        where: { id: sessionId },
        data: {
          status: 'FAILED',
        },
      });
    }
  }
}
