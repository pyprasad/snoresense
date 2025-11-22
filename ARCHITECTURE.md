# SnoreSense - Complete Architecture Documentation

## 🎯 Executive Summary

**SnoreSense** is a production-ready sleep wellness Android application that records snoring audio overnight, analyzes patterns using AI, estimates sleep stages, and provides personalized wellness guidance (NOT medical diagnosis).

**Key Positioning**: Sleep wellness companion, NOT a medical device.

## 📋 Technology Stack

### Mobile Application
- **Framework**: React Native 0.73+ (Bare workflow)
- **Language**: TypeScript 5.x
- **State Management**: Redux Toolkit
- **UI Library**: React Native Paper (Material Design)
- **Navigation**: React Navigation 6.x
- **HTTP Client**: Axios
- **Storage**: AsyncStorage + react-native-encrypted-storage
- **Testing**: Jest + React Native Testing Library

### Native Module (Android)
- **Language**: Kotlin 1.9+
- **Audio Recording**: MediaRecorder API
- **Service**: Foreground Service with notification
- **Bridge**: React Native TurboModules / Native Modules

### Backend API
- **Framework**: NestJS 10.x
- **Language**: TypeScript 5.x
- **Database**: PostgreSQL 15+
- **ORM**: Prisma 5.x
- **Authentication**: JWT (passport-jwt)
- **Validation**: class-validator + class-transformer
- **Testing**: Jest + Supertest

### Infrastructure
- **Containerization**: Docker + Docker Compose
- **Database**: PostgreSQL with connection pooling
- **Object Storage**: S3-compatible (optional, for audio uploads)
- **CI/CD Ready**: GitHub Actions templates included

## 🏗️ System Architecture

### High-Level Components

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER DEVICE (Android)                     │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │           React Native Application Layer               │    │
│  │  - UI Components (React Native Paper)                  │    │
│  │  - Redux Store (Global State)                          │    │
│  │  - Navigation (React Navigation)                       │    │
│  │  - Business Logic Services                             │    │
│  └────────────┬──────────────────────────┬────────────────┘    │
│               │                          │                      │
│               │                          │                      │
│  ┌────────────▼────────────┐   ┌────────▼──────────────┐      │
│  │   Native Audio Module   │   │   Local Storage       │      │
│  │  (Kotlin)               │   │  - Encrypted Storage  │      │
│  │  - MediaRecorder        │   │  - AsyncStorage       │      │
│  │  - Foreground Service   │   │  - Audio Files        │      │
│  │  - Wake Locks           │   └───────────────────────┘      │
│  └─────────────────────────┘                                   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTPS (REST API)
                             │ JWT Authentication
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                      BACKEND SERVICES                            │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │                    NestJS API Server                   │    │
│  │                                                         │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐ │    │
│  │  │ Auth Module  │  │ User Module  │  │ Trial Module│ │    │
│  │  │ - Register   │  │ - Profile    │  │ - Status    │ │    │
│  │  │ - Login      │  │ - Settings   │  │ - Config    │ │    │
│  │  │ - JWT Tokens │  │              │  │             │ │    │
│  │  └──────────────┘  └──────────────┘  └─────────────┘ │    │
│  │                                                         │    │
│  │  ┌──────────────────────┐  ┌─────────────────────┐   │    │
│  │  │  Session Module      │  │  Analytics Module   │   │    │
│  │  │  - Start/Stop        │  │  - Weekly Stats     │   │    │
│  │  │  - Audio Processing  │  │  - Monthly Trends   │   │    │
│  │  │  - Snore Analysis    │  │  - Progress         │   │    │
│  │  └──────────────────────┘  └─────────────────────┘   │    │
│  │                                                         │    │
│  │  ┌─────────────────────────────────────────────────┐  │    │
│  │  │        ML Analysis Service (Abstraction)        │  │    │
│  │  │  - Snore Detection Engine                       │  │    │
│  │  │  - Sleep Stage Estimator                        │  │    │
│  │  │  - Risk Indicator Calculator                    │  │    │
│  │  │  - Pattern Classifier                           │  │    │
│  │  └─────────────────────────────────────────────────┘  │    │
│  │                                                         │    │
│  │  ┌──────────────────────┐  ┌─────────────────────┐   │    │
│  │  │ Subscription Module  │  │  Exercises Module   │   │    │
│  │  │ - Google Play Billing│  │  - Library          │   │    │
│  │  │ - Webhook Handler    │  │  - Plans            │   │    │
│  │  └──────────────────────┘  └─────────────────────┘   │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              PostgreSQL Database (Prisma)              │    │
│  │  - Users, Sessions, Snore Data                         │    │
│  │  - Subscriptions, Trials                               │    │
│  │  - Exercise Progress                                   │    │
│  └────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────┘
```

## 📊 Data Models

### Core Entities

#### User
```typescript
{
  id: string (UUID)
  email: string (unique)
  passwordHash: string
  fullName: string
  createdAt: DateTime
  updatedAt: DateTime
  trialStartDate: DateTime
  trialEndDate: DateTime
  subscriptionStatus: enum (FREE_TRIAL, ACTIVE, EXPIRED, CANCELLED)
  subscriptionExpiresAt: DateTime?
}
```

#### SleepSession
```typescript
{
  id: string (UUID)
  userId: string (FK)
  startTime: DateTime
  endTime: DateTime?
  status: enum (RECORDING, PROCESSING, COMPLETED, FAILED)
  audioFileUrl: string?
  totalDuration: number (seconds)
  snoreDuration: number (seconds)
  snoreScore: number (0-100)
  createdAt: DateTime
}
```

#### SnoreEvent
```typescript
{
  id: string (UUID)
  sessionId: string (FK)
  timestamp: DateTime
  duration: number (seconds)
  intensity: number (0-100, decibel-like)
  snoreType: enum (NASAL, THROAT, MOUTH_BREATHING, CONGESTION, GASP)
  confidence: number (0-1)
}
```

#### SleepStage
```typescript
{
  id: string (UUID)
  sessionId: string (FK)
  startTime: DateTime
  endTime: DateTime
  stage: enum (LIGHT, DEEP, REM, AWAKE)
  confidence: number (0-1)
}
```

#### RiskIndicator
```typescript
{
  id: string (UUID)
  sessionId: string (FK)
  indicatorType: enum (FREQUENT_GAPS, GASPING_PATTERNS, FRAGMENTED_SLEEP)
  severity: enum (LOW, MODERATE, HIGH)
  message: string
  detectedAt: DateTime
}
```

## 🔒 Security & Privacy

### Data Protection
- **Encryption at Rest**: Audio files encrypted locally using AES-256
- **Encryption in Transit**: All API calls over HTTPS/TLS 1.3
- **JWT Tokens**: Short-lived access tokens (1h) + refresh tokens (7d)
- **Password Hashing**: bcrypt with cost factor 12
- **Input Validation**: All API inputs validated using class-validator

### Privacy Measures
- Users can delete recordings and session data
- GDPR-ready data export functionality
- Clear data retention policies (configurable)
- No third-party analytics without consent

## 💰 Business Model - Freemium with Configurable Trial

### Free Tier (During Trial)
- Full access to all features for configurable period (default: 30 days)
- Trial duration controlled by `TRIAL_DURATION_DAYS` environment variable

### Free Tier (After Trial)
- Basic snoring score only
- Last 3 nights of history
- 2 exercises per week
- No risk indicators
- No audio playback

### Premium Tier
- Full snore analysis with detailed breakdown
- Sleep stage timelines
- Risk indicators (wellness framing)
- Unlimited history and trends
- Audio clip playback
- Personalized exercise plans
- Weekly/monthly analytics

### Subscription Options
- Monthly: $9.99/month
- Annual: $79.99/year (33% savings)
- Managed via Google Play Billing

## 🧠 AI/ML Architecture (Abstraction Layer)

The system is designed with a clean abstraction layer to support multiple ML backends:

### Option 1: On-Device Inference
```
Audio → Kotlin → TensorFlow Lite Model → Results → React Native
```

### Option 2: Server-Side Inference
```
Audio → Upload → Backend ML Service → Process → Store Results → API Response
```

### Current Implementation
- **Abstraction Interface**: `IAnalysisEngine`
- **Stub Implementation**: Rule-based logic with realistic outputs
- **TODO Markers**: Clear integration points for real ML models
- **Model Versioning**: Support for A/B testing different models

### ML Pipeline (Future)
1. **Audio Preprocessing**: Noise reduction, normalization
2. **Feature Extraction**: MFCCs, spectrograms, zero-crossing rate
3. **Snore Detection**: Binary classifier (snore vs. silence)
4. **Snore Classification**: Multi-class model for snore types
5. **Sleep Stage Estimation**: Sequence model (LSTM/Transformer)
6. **Anomaly Detection**: Identify unusual breathing patterns

## 📱 Mobile App Structure

### Navigation Flow
```
Splash Screen
    ↓
Authentication (if not logged in)
    ↓
Onboarding (first time)
    ↓
Main Tab Navigator
    ├── Home
    ├── History
    ├── Exercises
    └── Settings

From Home:
    → Start Monitoring (Full Screen)
    → Morning Summary (Modal/Screen)
```

### State Management (Redux Toolkit)
```typescript
{
  auth: {
    user: User | null,
    tokens: { accessToken, refreshToken },
    isAuthenticated: boolean
  },
  session: {
    currentSession: Session | null,
    isRecording: boolean,
    status: string
  },
  trial: {
    status: SubscriptionStatus,
    daysRemaining: number,
    isExpired: boolean
  },
  history: {
    sessions: Session[],
    loading: boolean
  },
  exercises: {
    library: Exercise[],
    progress: ExerciseProgress[],
    currentPlan: Plan | null
  }
}
```

## 🚀 Deployment Architecture

### Development Environment
```bash
docker-compose up  # Starts PostgreSQL + Backend
cd mobile && npm run android  # Starts mobile app
```

### Production Environment
- **Backend**: Containerized NestJS on cloud platform (AWS ECS, GCP Cloud Run, etc.)
- **Database**: Managed PostgreSQL (AWS RDS, GCP Cloud SQL)
- **Storage**: S3 or equivalent for audio files
- **CDN**: CloudFront for static assets
- **Monitoring**: Application logs, error tracking (Sentry), metrics

### CI/CD Pipeline
1. **Code Push** → GitHub
2. **Automated Tests** → Jest (backend + mobile)
3. **Build** → Docker image (backend) + APK/AAB (mobile)
4. **Deploy** → Staging environment
5. **Manual Approval** → Production deployment

## 🧪 Testing Strategy

### Backend Tests
- **Unit Tests**: Service layer logic (80%+ coverage target)
- **Integration Tests**: API endpoints with test database
- **E2E Tests**: Critical user flows

### Mobile Tests
- **Unit Tests**: Redux reducers, utilities, services
- **Component Tests**: React components with Testing Library
- **E2E Tests**: Detox for critical flows (login, start session, etc.)

### Manual Testing
- Device compatibility testing (various Android versions)
- Audio recording in different scenarios
- Battery optimization testing
- Permission handling edge cases

## 📈 Monitoring & Analytics

### Application Metrics
- API response times
- Error rates
- Database query performance
- Active users (DAU/MAU)

### Business Metrics
- Trial conversion rate
- Subscription churn
- Feature usage (premium vs. free)
- Session completion rate

## 🔧 Configuration Management

### Environment Variables

#### Backend
```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/snoresense

# JWT
JWT_SECRET=<strong-secret>
JWT_EXPIRES_IN=1h
REFRESH_TOKEN_EXPIRES_IN=7d

# Trial Configuration
TRIAL_DURATION_DAYS=30  # ← CONFIGURABLE TRIAL LENGTH

# Storage
S3_BUCKET=snoresense-audio
S3_REGION=us-east-1

# Payments
GOOGLE_PLAY_SERVICE_ACCOUNT_JSON=<path>
```

#### Mobile
```typescript
// config/index.ts
export const Config = {
  API_BASE_URL: __DEV__
    ? 'http://10.0.2.2:3000/api'  // Android emulator
    : 'https://api.snoresense.com/api',

  TRIAL_DAYS: 30,  // Synced with backend

  AUDIO_CONFIG: {
    sampleRate: 44100,
    channels: 1,  // Mono
    encoding: 'AAC',
    maxSessionDuration: 36000  // 10 hours
  }
}
```

## 🔐 Legal & Compliance

### Disclaimers (Required in UI)
All analysis screens MUST include:

> "SnoreSense provides sleep wellness insights and lifestyle guidance only. It does NOT diagnose, treat, cure, or prevent any medical condition. Always consult a healthcare professional for medical advice."

### Data Handling
- GDPR compliant (EU users)
- CCPA compliant (California users)
- HIPAA NOT applicable (not a medical device)
- Clear privacy policy and terms of service

### Medical Device Regulations
- **NOT a medical device**: Positioned as wellness/lifestyle tool
- No diagnostic claims
- No treatment recommendations
- Users encouraged to see doctors for concerns

## 📚 Future Enhancements

1. **iOS Support**: Extend to iPhone users
2. **Partner Integrations**: Sleep tracking wearables
3. **Social Features**: Share progress with sleep coach
4. **Advanced ML**: Better models with more training data
5. **Telemedicine**: Connect with sleep specialists (via partnerships)
6. **Smart Home**: Integration with smart beds, CPAP devices
7. **Family Plans**: Multi-user subscriptions

---

**Version**: 1.0.0
**Last Updated**: 2025-11-22
**Maintained By**: SnoreSense Engineering Team
