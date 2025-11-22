/**
 * App Configuration
 * Centralized configuration for the entire mobile app
 */

const isDevelopment = __DEV__;

export const Config = {
  // API Configuration
  API_BASE_URL: isDevelopment
    ? 'http://10.0.2.2:3000/api' // Android emulator
    : 'https://api.snoresense.com/api', // Production

  // Trial Configuration (sync with backend)
  TRIAL_DURATION_DAYS: 30,

  // Audio Recording Configuration
  AUDIO_CONFIG: {
    sampleRate: 44100, // Hz
    channels: 1, // Mono
    encoding: 'AAC',
    bitRate: 128000, // 128 kbps
    maxSessionDuration: 36000, // 10 hours in seconds
    saveDirectory: 'snoresense_recordings',
  },

  // Session Configuration
  SESSION: {
    minDurationSeconds: 60, // Minimum 1 minute to be considered valid
    maxDurationSeconds: 36000, // Maximum 10 hours
  },

  // Storage Keys
  STORAGE_KEYS: {
    ACCESS_TOKEN: '@snoresense:accessToken',
    REFRESH_TOKEN: '@snoresense:refreshToken',
    USER_DATA: '@snoresense:userData',
    ONBOARDING_COMPLETE: '@snoresense:onboardingComplete',
    PERMISSIONS_GRANTED: '@snoresense:permissionsGranted',
  },

  // Feature Flags
  FEATURES: {
    enableAnalytics: false,
    enableCrashReporting: false,
    enableAudioUpload: true,
    enableOfflineMode: false,
  },

  // UI Configuration
  UI: {
    primaryColor: '#4A90E2',
    secondaryColor: '#7B68EE',
    errorColor: '#E74C3C',
    successColor: '#2ECC71',
    warningColor: '#F39C12',
  },

  // Subscription Plans
  SUBSCRIPTION: {
    monthlyProductId: 'snoresense_premium_monthly',
    annualProductId: 'snoresense_premium_annual',
    monthlyPrice: 9.99,
    annualPrice: 79.99,
  },
};

export default Config;
