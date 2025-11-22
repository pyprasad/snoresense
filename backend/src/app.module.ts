import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { SessionsModule } from './sessions/sessions.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { TrialModule } from './trial/trial.module';
import { SubscriptionModule } from './subscription/subscription.module';
import { ExercisesModule } from './exercises/exercises.module';
import { MlAnalysisModule } from './ml-analysis/ml-analysis.module';
import { PrismaModule } from './common/prisma/prisma.module';
import { HealthController } from './health/health.controller';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Rate limiting (10 requests per minute)
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 10,
      },
    ]),

    // Database
    PrismaModule,

    // Feature modules
    AuthModule,
    UsersModule,
    SessionsModule,
    AnalyticsModule,
    TrialModule,
    SubscriptionModule,
    ExercisesModule,
    MlAnalysisModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
