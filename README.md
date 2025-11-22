# 🌙 SnoreSense - Sleep Wellness Companion

**Production-ready Android mobile application for sleep monitoring and wellness guidance.**

> ⚠️ **IMPORTANT**: SnoreSense is a sleep wellness tool, NOT a medical device. It does NOT diagnose, treat, cure, or prevent any medical condition.

## 🎯 Overview

SnoreSense helps users understand their sleep patterns by recording snoring audio overnight, analyzing patterns using AI, and providing personalized wellness guidance and exercises.

### Key Features
- 🎤 **Overnight Audio Monitoring** - Records audio while you sleep (foreground service)
- 🤖 **AI-Powered Analysis** - Detects snoring patterns, types, and estimates sleep stages
- 📊 **Detailed Insights** - Morning summaries with snore scores and timelines
- 🏋️ **Personalized Exercises** - Anti-snoring exercises and wellness plans
- 💎 **Freemium Model** - 30-day configurable free trial, then subscription

## 📁 Project Structure

```
snoresense/
├── backend/                 # NestJS API Server
│   ├── src/
│   │   ├── auth/           # Authentication module
│   │   ├── users/          # User management
│   │   ├── sessions/       # Sleep session management
│   │   ├── analytics/      # Analytics and trends
│   │   ├── trial/          # Trial management
│   │   ├── subscription/   # Subscription handling
│   │   ├── ml-analysis/    # ML/AI analysis abstraction
│   │   ├── exercises/      # Exercise library
│   │   └── common/         # Shared utilities
│   ├── prisma/             # Database schema & migrations
│   ├── test/               # Integration tests
│   └── Dockerfile
├── mobile/                  # React Native App
│   ├── android/            # Native Android code
│   │   └── app/src/main/java/.../audiomonitor/
│   ├── ios/                # iOS (minimal for now)
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── screens/        # App screens
│       ├── navigation/     # Navigation setup
│       ├── services/       # API clients
│       ├── store/          # Redux state management
│       ├── modules/        # Native module interfaces
│       ├── config/         # App configuration
│       ├── utils/          # Utilities
│       └── types/          # TypeScript types
├── docs/                    # Additional documentation
├── docker-compose.yml       # Local development setup
└── README.md               # This file
```

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ and npm/yarn
- **Docker** and Docker Compose
- **Android Studio** (for mobile development)
- **JDK** 11 or higher
- **PostgreSQL** 15+ (or use Docker)

### 1. Clone and Install

```bash
git clone <repository-url>
cd snoresense
```

### 2. Start Backend

```bash
cd backend
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your configuration

# Start database with Docker
docker-compose up -d postgres

# Run migrations
npx prisma migrate dev

# Seed database (optional)
npm run seed

# Start backend server
npm run start:dev
```

Backend will be available at `http://localhost:3000`

### 3. Start Mobile App

```bash
cd mobile
npm install

# iOS dependencies (if building for iOS)
cd ios && pod install && cd ..

# Copy environment
cp .env.example .env

# Start Metro bundler
npm start

# In another terminal, run Android
npm run android
```

### 4. Using Docker Compose (Recommended)

```bash
# Start everything (database + backend)
docker-compose up

# Backend will be at http://localhost:3000
# Database at localhost:5432
```

## 🔧 Configuration

### Backend Environment Variables

Create `backend/.env`:

```bash
# Database
DATABASE_URL="postgresql://snoresense:password@localhost:5432/snoresense?schema=public"

# JWT Authentication
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="1h"
REFRESH_TOKEN_SECRET="your-super-secret-refresh-token-key"
REFRESH_TOKEN_EXPIRES_IN="7d"

# Trial Configuration (CONFIGURABLE)
TRIAL_DURATION_DAYS=30

# Server
PORT=3000
NODE_ENV=development

# Optional: Object Storage
S3_BUCKET=snoresense-audio
S3_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret

# Optional: Google Play Billing
GOOGLE_PLAY_SERVICE_ACCOUNT_JSON=/path/to/service-account.json
```

### Mobile Environment Variables

Create `mobile/.env`:

```bash
API_BASE_URL=http://10.0.2.2:3000/api
TRIAL_DURATION_DAYS=30
```

## 📱 Mobile App Usage

1. **Sign Up/Login**: Create an account or log in
2. **Start Free Trial**: Automatically begins on first login (30 days default)
3. **Onboarding**: Grant permissions (audio recording, notifications)
4. **Start Monitoring**: Tap "Start Sleep Monitoring" before bed
5. **Sleep**: App records in background all night
6. **Morning Summary**: View analysis, snore score, sleep stages
7. **Exercises**: Complete personalized anti-snoring exercises
8. **Track Progress**: View trends and improvements over time

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

### Mobile Tests

```bash
cd mobile

# Unit tests
npm test

# Component tests
npm test -- --coverage

# E2E tests (requires Detox setup)
npm run e2e:build
npm run e2e:test
```

## 🏗️ Development

### Backend Development

```bash
cd backend

# Development mode with hot reload
npm run start:dev

# Build for production
npm run build

# Run production build
npm run start:prod

# Generate Prisma client after schema changes
npx prisma generate

# Create new migration
npx prisma migrate dev --name your_migration_name
```

### Mobile Development

```bash
cd mobile

# Run on Android
npm run android

# Run on iOS
npm run ios

# Type checking
npm run typescript

# Linting
npm run lint

# Clear cache if needed
npm start -- --reset-cache
```

## 📊 API Documentation

Once the backend is running, visit:
- **Swagger UI**: http://localhost:3000/api/docs
- **Health Check**: http://localhost:3000/health

### Key Endpoints

```
POST   /api/auth/register          - Register new user
POST   /api/auth/login             - Login
GET    /api/auth/me                - Get current user
POST   /api/sessions/start         - Start sleep session
POST   /api/sessions/stop          - Stop session
GET    /api/sessions/:id           - Get session details
GET    /api/sessions/history       - Get session history
GET    /api/analytics/weekly       - Weekly analytics
GET    /api/trial/status           - Trial status
GET    /api/subscription/status    - Subscription status
GET    /api/exercises              - Get exercise library
```

## 🎨 UI/UX

- **Design System**: Material Design 3 (via React Native Paper)
- **Color Scheme**: Calming blues and purples (sleep-themed)
- **Typography**: Roboto (Android default)
- **Icons**: Material Community Icons

## 🔒 Security

- ✅ HTTPS/TLS for all API communication
- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt (cost factor 12)
- ✅ Input validation on all endpoints
- ✅ Rate limiting on auth endpoints
- ✅ Encrypted local storage for sensitive data
- ✅ Audio file encryption (AES-256)

## 💰 Monetization

### Free Trial
- **Duration**: 30 days (configurable via `TRIAL_DURATION_DAYS`)
- **Full Access**: All premium features during trial

### Post-Trial Free Tier
- Basic snoring score only
- Last 3 nights of history
- Limited exercises (2/week)

### Premium Subscription
- Full snore analysis
- Sleep stage timelines
- Risk indicators
- Unlimited history
- Audio playback
- Personalized plans
- **Pricing**: $9.99/month or $79.99/year

## 📜 Legal & Compliance

### Disclaimers

**Medical Disclaimer**:
> SnoreSense provides sleep wellness insights and lifestyle guidance only. It does NOT diagnose, treat, cure, or prevent any medical condition. Always consult a healthcare professional for medical advice.

### Privacy
- GDPR compliant
- CCPA compliant
- Users can export/delete their data
- See `PRIVACY_POLICY.md` for details

### Terms of Service
See `TERMS_OF_SERVICE.md`

## 🐛 Troubleshooting

### Backend won't start
- Check PostgreSQL is running: `docker-compose ps`
- Verify DATABASE_URL in .env
- Run migrations: `npx prisma migrate dev`

### Mobile app won't build
- Clean build: `cd mobile/android && ./gradlew clean`
- Clear Metro cache: `npm start -- --reset-cache`
- Reinstall dependencies: `rm -rf node_modules && npm install`

### Audio recording not working
- Check microphone permission granted
- Verify foreground service is running (notification visible)
- Check Android battery optimization settings
- Test on physical device (not all emulators support audio)

## 📈 Roadmap

- [ ] iOS support
- [ ] Real ML models (TensorFlow Lite)
- [ ] Cloud sync for audio files
- [ ] Smart home integrations
- [ ] Wearable device sync
- [ ] Telemedicine partnerships
- [ ] Family plans

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

Proprietary - All rights reserved

## 📞 Support

- **Email**: support@snoresense.com
- **Documentation**: https://docs.snoresense.com
- **Issues**: GitHub Issues

---

Built with ❤️ for better sleep

**Version**: 1.0.0
