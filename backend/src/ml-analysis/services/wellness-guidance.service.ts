import { Injectable } from '@nestjs/common';

/**
 * Wellness Guidance Service
 *
 * Generates personalized wellness tips based on sleep patterns
 * All guidance is non-medical and focused on lifestyle improvements
 */
@Injectable()
export class WellnessGuidanceService {
  /**
   * Generate personalized wellness guidance
   */
  async generateGuidance(
    sessionId: string,
    snoreEvents: any[],
    sleepStages: any[],
    riskIndicators: any[],
  ) {
    const tips: string[] = [];

    // Analyze snore type distribution
    const snoreTypes = this.analyzeSnoreTypes(snoreEvents);

    // Generate tips based on patterns
    if (snoreTypes.nasal > snoreTypes.total * 0.5) {
      tips.push(
        'Nasal snoring detected: Try using nasal strips or a saline rinse before bed',
      );
      tips.push(
        'Keep your bedroom humidified to reduce nasal congestion',
      );
    }

    if (snoreTypes.throat > snoreTypes.total * 0.3) {
      tips.push(
        'Throat snoring noticed: Tongue and throat exercises may help strengthen muscles',
      );
      tips.push(
        'Avoid alcohol 3-4 hours before bedtime as it relaxes throat muscles',
      );
    }

    if (snoreTypes.mouthBreathing > 0) {
      tips.push(
        'Mouth breathing detected: Practice nasal breathing exercises during the day',
      );
      tips.push(
        'Consult with a healthcare provider about potential nasal blockages',
      );
    }

    // Sleep stage analysis
    const stageAnalysis = this.analyzeSleepStages(sleepStages);

    if (stageAnalysis.deepSleepPercentage < 15) {
      tips.push(
        'Limited deep sleep: Try avoiding screens 1 hour before bed',
      );
      tips.push(
        'Create a cool, dark sleep environment (60-67°F / 15-19°C)',
      );
    }

    if (stageAnalysis.remPercentage < 20) {
      tips.push(
        'REM sleep could be improved: Maintain a consistent sleep schedule',
      );
      tips.push(
        'Regular exercise can improve REM sleep, but not right before bed',
      );
    }

    // Risk indicator-specific guidance
    if (riskIndicators.some((i) => i.indicatorType === 'FREQUENT_GAPS')) {
      tips.push(
        'Try sleeping on your side instead of your back',
      );
      tips.push(
        'Consider a sleep consultation if breathing irregularities persist',
      );
    }

    // General wellness tips
    tips.push(
      'Maintain a consistent sleep schedule, even on weekends',
    );
    tips.push(
      'Limit caffeine intake after 2 PM for better sleep quality',
    );

    return {
      tips: tips.slice(0, 6), // Limit to top 6 tips
      snoreTypeDistribution: snoreTypes,
      sleepStageAnalysis: stageAnalysis,
    };
  }

  /**
   * Analyze snore type distribution
   */
  private analyzeSnoreTypes(snoreEvents: any[]) {
    const total = snoreEvents.length;
    const nasal = snoreEvents.filter((e) => e.snoreType === 'NASAL').length;
    const throat = snoreEvents.filter((e) => e.snoreType === 'THROAT').length;
    const mouthBreathing = snoreEvents.filter(
      (e) => e.snoreType === 'MOUTH_BREATHING',
    ).length;
    const congestion = snoreEvents.filter(
      (e) => e.snoreType === 'CONGESTION',
    ).length;
    const gasp = snoreEvents.filter((e) => e.snoreType === 'GASP').length;

    return {
      total,
      nasal,
      throat,
      mouthBreathing,
      congestion,
      gasp,
    };
  }

  /**
   * Analyze sleep stage distribution
   */
  private analyzeSleepStages(sleepStages: any[]) {
    const totalMinutes = sleepStages.reduce(
      (sum, s) =>
        sum +
        (new Date(s.endTime).getTime() - new Date(s.startTime).getTime()) /
          60000,
      0,
    );

    const lightMinutes = sleepStages
      .filter((s) => s.stage === 'LIGHT')
      .reduce(
        (sum, s) =>
          sum +
          (new Date(s.endTime).getTime() - new Date(s.startTime).getTime()) /
            60000,
        0,
      );

    const deepMinutes = sleepStages
      .filter((s) => s.stage === 'DEEP')
      .reduce(
        (sum, s) =>
          sum +
          (new Date(s.endTime).getTime() - new Date(s.startTime).getTime()) /
            60000,
        0,
      );

    const remMinutes = sleepStages
      .filter((s) => s.stage === 'REM')
      .reduce(
        (sum, s) =>
          sum +
          (new Date(s.endTime).getTime() - new Date(s.startTime).getTime()) /
            60000,
        0,
      );

    return {
      totalMinutes: Math.round(totalMinutes),
      lightSleepPercentage:
        totalMinutes > 0 ? Math.round((lightMinutes / totalMinutes) * 100) : 0,
      deepSleepPercentage:
        totalMinutes > 0 ? Math.round((deepMinutes / totalMinutes) * 100) : 0,
      remPercentage:
        totalMinutes > 0 ? Math.round((remMinutes / totalMinutes) * 100) : 0,
    };
  }
}
