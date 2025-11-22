import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { SnoreDetectionService } from './services/snore-detection.service';
import { SleepStageService } from './services/sleep-stage.service';
import { RiskIndicatorService } from './services/risk-indicator.service';
import { WellnessGuidanceService } from './services/wellness-guidance.service';

/**
 * Main analysis orchestrator
 * This service coordinates all ML analysis components
 */
@Injectable()
export class AnalysisService {
  constructor(
    private prisma: PrismaService,
    private snoreDetection: SnoreDetectionService,
    private sleepStage: SleepStageService,
    private riskIndicator: RiskIndicatorService,
    private wellnessGuidance: WellnessGuidanceService,
  ) {}

  /**
   * Analyze a complete sleep session
   * This is the main entry point for ML analysis
   */
  async analyzeSession(sessionId: string, audioFileUrl: string | null) {
    console.log(`🧠 Starting ML analysis for session ${sessionId}`);

    // TODO: In production, download audio file from storage
    // const audioData = await this.downloadAudioFile(audioFileUrl);

    // 1. Detect snore events
    const snoreEvents = await this.snoreDetection.detectSnores(
      sessionId,
      audioFileUrl,
    );

    console.log(`  ✓ Detected ${snoreEvents.length} snore events`);

    // 2. Estimate sleep stages
    const sleepStages = await this.sleepStage.estimateSleepStages(
      sessionId,
      audioFileUrl,
    );

    console.log(`  ✓ Estimated ${sleepStages.length} sleep stage transitions`);

    // 3. Calculate risk indicators
    const riskIndicators = await this.riskIndicator.calculateRiskIndicators(
      sessionId,
      snoreEvents,
      sleepStages,
    );

    console.log(`  ✓ Identified ${riskIndicators.length} risk indicators`);

    // 4. Generate wellness guidance
    const guidance = await this.wellnessGuidance.generateGuidance(
      sessionId,
      snoreEvents,
      sleepStages,
      riskIndicators,
    );

    console.log(`  ✓ Generated ${guidance.tips.length} wellness tips`);

    // 5. Calculate snore score (0-100, higher is better)
    const snoreScore = this.calculateSnoreScore(snoreEvents, sleepStages);

    // 6. Create session summary
    await this.createSessionSummary(
      sessionId,
      snoreEvents,
      sleepStages,
      snoreScore,
      guidance.tips,
    );

    console.log(`✅ ML analysis complete for session ${sessionId}`);

    return {
      snoreEvents,
      sleepStages,
      riskIndicators,
      guidance,
      snoreScore,
    };
  }

  /**
   * Calculate overall snore score (0-100, higher is better)
   */
  private calculateSnoreScore(snoreEvents: any[], sleepStages: any[]): number {
    // Simple scoring algorithm (can be improved with ML)
    let score = 100;

    // Penalize for total snore events
    score -= Math.min(snoreEvents.length * 0.5, 30);

    // Penalize for high-intensity snoring
    const avgIntensity =
      snoreEvents.reduce((sum, e) => sum + e.intensity, 0) /
      (snoreEvents.length || 1);
    score -= avgIntensity * 0.2;

    // Penalize for gasp events (more serious)
    const gaspEvents = snoreEvents.filter((e) => e.snoreType === 'GASP');
    score -= gaspEvents.length * 2;

    // Bonus for good deep sleep percentage
    const deepSleepStages = sleepStages.filter((s) => s.stage === 'DEEP');
    const totalSleepMinutes =
      sleepStages.reduce(
        (sum, s) =>
          sum +
          (new Date(s.endTime).getTime() - new Date(s.startTime).getTime()),
        0,
      ) /
      60000;
    const deepSleepMinutes =
      deepSleepStages.reduce(
        (sum, s) =>
          sum +
          (new Date(s.endTime).getTime() - new Date(s.startTime).getTime()),
        0,
      ) / 60000;
    const deepSleepPercentage =
      totalSleepMinutes > 0 ? (deepSleepMinutes / totalSleepMinutes) * 100 : 0;

    if (deepSleepPercentage > 20) {
      score += 10;
    }

    return Math.max(0, Math.min(100, Math.round(score)));
  }

  /**
   * Create session summary for quick retrieval
   */
  private async createSessionSummary(
    sessionId: string,
    snoreEvents: any[],
    sleepStages: any[],
    overallQualityScore: number,
    improvementTips: any[],
  ) {
    // Count snore types
    const nasalSnores = snoreEvents.filter((e) => e.snoreType === 'NASAL').length;
    const throatSnores = snoreEvents.filter((e) => e.snoreType === 'THROAT').length;
    const mouthBreathingSnores = snoreEvents.filter(
      (e) => e.snoreType === 'MOUTH_BREATHING',
    ).length;
    const congestionSnores = snoreEvents.filter(
      (e) => e.snoreType === 'CONGESTION',
    ).length;
    const gaspEvents = snoreEvents.filter((e) => e.snoreType === 'GASP').length;

    // Count sleep stage durations (in minutes)
    const lightSleepMinutes = this.calculateStageMinutes(
      sleepStages,
      'LIGHT',
    );
    const deepSleepMinutes = this.calculateStageMinutes(sleepStages, 'DEEP');
    const remSleepMinutes = this.calculateStageMinutes(sleepStages, 'REM');
    const awakeMinutes = this.calculateStageMinutes(sleepStages, 'AWAKE');

    await this.prisma.sessionSummary.create({
      data: {
        sessionId,
        totalSnores: snoreEvents.length,
        nasalSnores,
        throatSnores,
        mouthBreathingSnores,
        congestionSnores,
        gaspEvents,
        lightSleepMinutes,
        deepSleepMinutes,
        remSleepMinutes,
        awakeMinutes,
        overallQualityScore,
        improvementTips,
      },
    });
  }

  /**
   * Calculate total minutes for a specific sleep stage
   */
  private calculateStageMinutes(sleepStages: any[], stage: string): number {
    const stages = sleepStages.filter((s) => s.stage === stage);
    const totalMs = stages.reduce(
      (sum, s) =>
        sum +
        (new Date(s.endTime).getTime() - new Date(s.startTime).getTime()),
      0,
    );
    return Math.round(totalMs / 60000);
  }
}
