/**
 * TypeScript Type Definitions
 */

// User Types
export interface User {
  id: string;
  email: string;
  fullName: string;
  createdAt: string;
  subscriptionStatus: SubscriptionStatus;
  trialEndDate?: string;
}

export enum SubscriptionStatus {
  FREE_TRIAL = 'FREE_TRIAL',
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED',
}

export enum SubscriptionPlan {
  MONTHLY = 'MONTHLY',
  ANNUAL = 'ANNUAL',
}

// Session Types
export interface SleepSession {
  id: string;
  userId: string;
  startTime: string;
  endTime?: string;
  status: SessionStatus;
  audioFileUrl?: string;
  totalDuration?: number; // seconds
  snoreDuration?: number; // seconds
  snoreScore?: number; // 0-100
  summary?: SessionSummary;
}

export enum SessionStatus {
  RECORDING = 'RECORDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

// Snore Event Types
export interface SnoreEvent {
  id: string;
  timestamp: string;
  duration: number;
  intensity: number; // 0-100
  snoreType: SnoreType;
  confidence: number; // 0-1
}

export enum SnoreType {
  NASAL = 'NASAL',
  THROAT = 'THROAT',
  MOUTH_BREATHING = 'MOUTH_BREATHING',
  CONGESTION = 'CONGESTION',
  GASP = 'GASP',
  UNKNOWN = 'UNKNOWN',
}

// Sleep Stage Types
export interface SleepStage {
  id: string;
  startTime: string;
  endTime: string;
  stage: SleepStageType;
  confidence: number;
}

export enum SleepStageType {
  LIGHT = 'LIGHT',
  DEEP = 'DEEP',
  REM = 'REM',
  AWAKE = 'AWAKE',
}

// Risk Indicator Types
export interface RiskIndicator {
  id: string;
  indicatorType: IndicatorType;
  severity: Severity;
  message: string;
  metadata?: any;
}

export enum IndicatorType {
  FREQUENT_GAPS = 'FREQUENT_GAPS',
  GASPING_PATTERNS = 'GASPING_PATTERNS',
  FRAGMENTED_SLEEP = 'FRAGMENTED_SLEEP',
  HEAVY_SNORING = 'HEAVY_SNORING',
  POSITIONAL_SNORING = 'POSITIONAL_SNORING',
}

export enum Severity {
  LOW = 'LOW',
  MODERATE = 'MODERATE',
  HIGH = 'HIGH',
}

// Session Summary
export interface SessionSummary {
  id: string;
  totalSnores: number;
  nasalSnores: number;
  throatSnores: number;
  mouthBreathingSnores: number;
  congestionSnores: number;
  gaspEvents: number;
  lightSleepMinutes: number;
  deepSleepMinutes: number;
  remSleepMinutes: number;
  awakeMinutes: number;
  overallQualityScore: number;
  improvementTips: string[];
}

// Exercise Types
export interface Exercise {
  id: string;
  title: string;
  description: string;
  category: ExerciseCategory;
  instructions: string[];
  duration: number; // seconds
  difficulty: Difficulty;
  benefitsFor: SnoreType[];
  imageUrl?: string;
  videoUrl?: string;
}

export enum ExerciseCategory {
  TONGUE_STRENGTHENING = 'TONGUE_STRENGTHENING',
  SOFT_PALATE = 'SOFT_PALATE',
  JAW_POSTURE = 'JAW_POSTURE',
  BREATHING = 'BREATHING',
  NASAL = 'NASAL',
  OVERALL_FITNESS = 'OVERALL_FITNESS',
}

export enum Difficulty {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
}

export interface ExercisePlan {
  id: string;
  name: string;
  description: string;
  duration: number; // days
  difficulty: Difficulty;
  exercises: PlanExercise[];
}

export interface PlanExercise {
  id: string;
  day: number;
  order: number;
  exercise: Exercise;
}

export interface ExerciseProgress {
  id: string;
  exerciseId: string;
  completedAt: string;
  rating?: number;
  notes?: string;
  exercise?: Exercise;
}

// Analytics Types
export interface WeeklyAnalytics {
  period: 'weekly';
  sessions: SessionDataPoint[];
  averageSnoreScore: number;
  totalSessions: number;
  trend: 'improving' | 'declining' | 'neutral';
}

export interface MonthlyAnalytics {
  period: 'monthly';
  totalSessions: number;
  averageSnoreScore: number;
  bestNight: {
    date: string;
    score: number;
  } | null;
  worstNight: {
    date: string;
    score: number;
  } | null;
  trends: {
    averageDeepSleep: number;
    averageTotalSnores: number;
    riskIndicatorCount: number;
  };
}

export interface SessionDataPoint {
  date: string;
  snoreScore?: number;
  totalSnores?: number;
  deepSleepMinutes?: number;
}

// Trial Status
export interface TrialStatus {
  status: SubscriptionStatus;
  isTrialActive: boolean;
  trialStartDate?: string;
  trialEndDate?: string;
  daysRemaining: number;
  trialDurationDays: number;
  subscriptionPlan?: SubscriptionPlan;
  subscriptionExpiresAt?: string;
}

// API Response Types
export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
}

// Navigation Types
export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Onboarding: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  History: undefined;
  Exercises: undefined;
  Settings: undefined;
};

export type HomeStackParamList = {
  HomeScreen: undefined;
  MonitorScreen: { sessionId: string };
  SummaryScreen: { sessionId: string };
};

export type ExercisesStackParamList = {
  ExercisesListScreen: undefined;
  ExerciseDetailScreen: { exerciseId: string };
  ExercisePlansScreen: undefined;
  PlanDetailScreen: { planId: string };
};
