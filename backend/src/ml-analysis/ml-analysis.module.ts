import { Module } from '@nestjs/common';
import { AnalysisService } from './analysis.service';
import { SnoreDetectionService } from './services/snore-detection.service';
import { SleepStageService } from './services/sleep-stage.service';
import { RiskIndicatorService } from './services/risk-indicator.service';
import { WellnessGuidanceService } from './services/wellness-guidance.service';

@Module({
  providers: [
    AnalysisService,
    SnoreDetectionService,
    SleepStageService,
    RiskIndicatorService,
    WellnessGuidanceService,
  ],
  exports: [AnalysisService],
})
export class MlAnalysisModule {}
