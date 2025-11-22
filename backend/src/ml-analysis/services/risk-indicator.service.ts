import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { IndicatorType, Severity } from '@prisma/client';

/**
 * Risk Indicator Service
 *
 * Identifies potential wellness risk patterns (NON-DIAGNOSTIC)
 *
 * IMPORTANT: All outputs must be framed as wellness guidance,
 * NOT medical diagnoses. Use careful language that encourages
 * users to consult healthcare professionals.
 */
@Injectable()
export class RiskIndicatorService {
  constructor(private prisma: PrismaService) {}

  /**
   * Calculate non-diagnostic wellness risk indicators
   */
  async calculateRiskIndicators(
    sessionId: string,
    snoreEvents: any[],
    sleepStages: any[],
  ) {
    console.log('  ⚠️  Calculating wellness indicators...');

    const indicators: any[] = [];

    // 1. Check for frequent silent gaps after snoring
    const gapIndicator = this.checkForFrequentGaps(
      sessionId,
      snoreEvents,
    );
    if (gapIndicator) indicators.push(gapIndicator);

    // 2. Check for gasping patterns
    const gaspIndicator = this.checkForGaspingPatterns(
      sessionId,
      snoreEvents,
    );
    if (gaspIndicator) indicators.push(gaspIndicator);

    // 3. Check for highly fragmented sleep
    const fragmentationIndicator = this.checkForFragmentation(
      sessionId,
      sleepStages,
    );
    if (fragmentationIndicator) indicators.push(fragmentationIndicator);

    // 4. Check for heavy snoring patterns
    const heavySnoring = this.checkForHeavySnoring(
      sessionId,
      snoreEvents,
    );
    if (heavySnoring) indicators.push(heavySnoring);

    // Save to database
    if (indicators.length > 0) {
      await this.prisma.riskIndicator.createMany({
        data: indicators,
      });
    }

    return indicators;
  }

  /**
   * Check for frequent gaps (potential breathing irregularities)
   */
  private checkForFrequentGaps(sessionId: string, snoreEvents: any[]) {
    // Simple heuristic: look for gaps between snore events
    let longGaps = 0;

    for (let i = 1; i < snoreEvents.length; i++) {
      const gap =
        (snoreEvents[i].timestamp.getTime() -
          (snoreEvents[i - 1].timestamp.getTime() +
            snoreEvents[i - 1].duration * 1000)) /
        1000;

      if (gap > 30) {
        // 30+ second gaps
        longGaps++;
      }
    }

    if (longGaps > 5) {
      return {
        sessionId,
        indicatorType: 'FREQUENT_GAPS' as IndicatorType,
        severity: longGaps > 15 ? ('HIGH' as Severity) : ('MODERATE' as Severity),
        message:
          'We noticed some irregular breathing patterns with pauses after snoring sounds. ' +
          'While this is NOT a diagnosis, patterns like these can sometimes be associated with sleep-disordered breathing. ' +
          'Consider discussing your sleep quality with a healthcare professional if you feel concerned.',
        metadata: { longGapCount: longGaps },
      };
    }

    return null;
  }

  /**
   * Check for gasping-like events
   */
  private checkForGaspingPatterns(sessionId: string, snoreEvents: any[]) {
    const gaspEvents = snoreEvents.filter((e) => e.snoreType === 'GASP');

    if (gaspEvents.length > 3) {
      return {
        sessionId,
        indicatorType: 'GASPING_PATTERNS' as IndicatorType,
        severity:
          gaspEvents.length > 10 ? ('HIGH' as Severity) : ('MODERATE' as Severity),
        message:
          'We detected several gasping-like sounds during your sleep. ' +
          'This is a wellness observation, not a medical diagnosis. ' +
          'Gasping sounds can occur for various reasons. If this pattern continues or you feel fatigued, ' +
          'you may want to consult a sleep specialist.',
        metadata: { gaspCount: gaspEvents.length },
      };
    }

    return null;
  }

  /**
   * Check for fragmented sleep (many stage transitions)
   */
  private checkForFragmentation(sessionId: string, sleepStages: any[]) {
    // Count transitions to awake state
    const awakenings = sleepStages.filter((s) => s.stage === 'AWAKE').length;

    if (awakenings > 8) {
      return {
        sessionId,
        indicatorType: 'FRAGMENTED_SLEEP' as IndicatorType,
        severity: awakenings > 15 ? ('HIGH' as Severity) : ('MODERATE' as Severity),
        message:
          'Your sleep appears to have been fragmented with multiple wake periods. ' +
          'Fragmented sleep can affect how rested you feel. ' +
          'Consider evaluating your sleep environment, stress levels, and bedtime routine. ' +
          'If this persists, a healthcare provider can offer personalized guidance.',
        metadata: { awakeningCount: awakenings },
      };
    }

    return null;
  }

  /**
   * Check for heavy, consistent snoring
   */
  private checkForHeavySnoring(sessionId: string, snoreEvents: any[]) {
    if (snoreEvents.length === 0) return null;

    const avgIntensity =
      snoreEvents.reduce((sum, e) => sum + e.intensity, 0) /
      snoreEvents.length;

    if (avgIntensity > 75 && snoreEvents.length > 30) {
      return {
        sessionId,
        indicatorType: 'HEAVY_SNORING' as IndicatorType,
        severity: avgIntensity > 85 ? ('HIGH' as Severity) : ('MODERATE' as Severity),
        message:
          'You experienced frequent, loud snoring throughout the night. ' +
          'While snoring itself is common, persistent heavy snoring may indicate ' +
          'airway restrictions or other factors affecting your sleep quality. ' +
          'Lifestyle changes (weight management, sleep position) and professional ' +
          'guidance can often help improve this.',
        metadata: { avgIntensity, eventCount: snoreEvents.length },
      };
    }

    return null;
  }
}
