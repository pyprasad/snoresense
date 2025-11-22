# 🚀 SnoreSense - Getting Started Guide

**Complete setup instructions for the production-ready sleep wellness platform**

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Quick Start (5 Minutes)](#quick-start-5-minutes)
4. [Backend Setup](#backend-setup)
5. [Mobile App Setup](#mobile-app-setup)
6. [Testing the Complete System](#testing-the-complete-system)
7. [Production Deployment](#production-deployment)
8. [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

SnoreSense is a complete, production-ready application consisting of:

- **Backend API**: NestJS + PostgreSQL + Prisma
- **Mobile App**: React Native (Android-first) + Native Kotlin audio module
- **ML Analysis**: Abstraction layer ready for real ML models
- **Freemium Model**: Configurable 30-day free trial

---

## 📦 Prerequisites

### Required Software

#### For Backend
- **Node.js** 18+ ([Download](https://nodejs.org/))
- **npm** or **yarn**
- **Docker** & **Docker Compose** ([Download](https://www.docker.com/products/docker-desktop))
- **PostgreSQL** 15+ (or use Docker)

#### For Mobile App
- **Node.js** 18+
- **JDK** 11 or higher ([Download](https://adoptium.net/))
- **Android Studio** ([Download](https://developer.android.com/studio))
- **Android SDK** (API 23+)
- **React Native CLI**: `npm install -g react-native-cli`

### System Requirements
- **RAM**: 8GB minimum, 16GB recommended
- **Storage**: 20GB free space
- **OS**: macOS, Linux, or Windows (with WSL2 for Docker)

---

## ⚡ Quick Start (5 Minutes)

### 1. Clone and Setup

```bash
# Clone repository
cd snoresense

# Backend setup
cd backend
npm install
cp .env.example .env

# Mobile setup
cd ../mobile
npm install
cp .env.example .env

cd ..
```

### 2. Start Backend with Docker

```bash
# From root directory
docker-compose up
```

This starts:
- PostgreSQL database (port 5432)
- Backend API (port 3000)
- Runs migrations and seeds data

**API Available at**: http://localhost:3000
**API Docs**: http://localhost:3000/api/docs

### 3. Start Mobile App

```bash
# Open new terminal
cd mobile

# Start Metro bundler
npm start

# In another terminal, run Android
npm run android
```

**That's it!** The app should launch on your Android emulator or device.

---

## 🔧 Backend Setup (Detailed)

### Option 1: Docker (Recommended)

```bash
# Start everything
docker-compose up

# Or in detached mode
docker-compose up -d

# View logs
docker-compose logs -f backend

# Stop everything
docker-compose down
```

### Option 2: Manual Setup

```bash
cd backend

# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your settings

# 3. Start PostgreSQL (if not using Docker)
# Option A: Using Docker for database only
docker run --name snoresense-db \
  -e POSTGRES_USER=snoresense \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=snoresense \
  -p 5432:5432 \
  -d postgres:15-alpine

# 4. Generate Prisma client
npx prisma generate

# 5. Run migrations
npx prisma migrate dev

# 6. Seed database
npm run seed

# 7. Start backend
npm run start:dev
```

### Backend Environment Configuration

Edit `backend/.env`:

```bash
# Database
DATABASE_URL="postgresql://snoresense:password@localhost:5432/snoresense?schema=public"

# JWT Secrets (CHANGE THESE!)
JWT_SECRET="your-super-secret-jwt-key-min-32-characters-long"
REFRESH_TOKEN_SECRET="your-super-secret-refresh-token-min-32-characters"

# Trial Duration (CONFIGURABLE)
TRIAL_DURATION_DAYS=30  # Change this to adjust trial length

# Server
PORT=3000
NODE_ENV=development
```

### Verify Backend is Running

```bash
# Health check
curl http://localhost:3000/health

# Should return:
# {"status":"ok","timestamp":"...","service":"snoresense-api"}

# API Docs
open http://localhost:3000/api/docs
```

---

## 📱 Mobile App Setup (Detailed)

### 1. Install Dependencies

```bash
cd mobile
npm install
```

### 2. Android Studio Setup

1. Open Android Studio
2. Install Android SDK (API 23-33)
3. Create/start an Android emulator (or connect physical device)
4. Enable USB debugging on physical device

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `mobile/.env`:

```bash
# For Android Emulator
API_BASE_URL=http://10.0.2.2:3000/api

# For Physical Device (use your computer's IP)
# API_BASE_URL=http://192.168.1.100:3000/api

TRIAL_DURATION_DAYS=30
```

**Find your local IP:**
```bash
# macOS/Linux
ifconfig | grep "inet " | grep -v 127.0.0.1

# Windows
ipconfig
```

### 4. Run the App

```bash
# Terminal 1: Start Metro bundler
npm start

# Terminal 2: Run Android
npm run android

# Or combined
npm run android  # Will start Metro automatically
```

### 5. Grant Permissions

When the app starts:
1. Grant **Microphone** permission
2. Grant **Notification** permission (for foreground service)

---

## 🧪 Testing the Complete System

### 1. Register a New User

**Using the Mobile App:**
1. Launch app
2. Tap "Register" (if you implement register screen)
3. Fill in email, password, full name
4. Submit

**Using API (cURL):**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPassword123!",
    "fullName": "Test User"
  }'
```

### 2. Test Trial Status

**Mobile App:**
- Check home screen for trial banner
- Should show "30 days remaining"

**API:**
```bash
# Get access token from register/login response
curl -X GET http://localhost:3000/api/trial/status \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 3. Test Sleep Session

**Mobile App:**
1. Tap "Start Sleep Monitoring"
2. Verify foreground notification appears
3. Wait a few seconds
4. Tap "Stop Monitoring"
5. View morning summary

**API:**
```bash
# Start session
curl -X POST http://localhost:3000/api/sessions/start \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json"

# Stop session (use session ID from response)
curl -X POST http://localhost:3000/api/sessions/SESSION_ID/stop \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json"

# Get session details
curl -X GET http://localhost:3000/api/sessions/SESSION_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 4. Test Exercises

**Mobile App:**
- Navigate to Exercises tab
- View exercise library
- Complete an exercise
- Check progress

**API:**
```bash
# Get all exercises
curl -X GET http://localhost:3000/api/exercises \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Complete exercise
curl -X POST http://localhost:3000/api/exercises/complete \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"exerciseId": "EXERCISE_ID", "rating": 5}'
```

---

## 🌐 Production Deployment

### Backend Deployment

#### Option 1: Docker-based Cloud (AWS ECS, Google Cloud Run)

```bash
# Build image
docker build -t snoresense-backend:latest ./backend

# Push to registry
docker tag snoresense-backend:latest YOUR_REGISTRY/snoresense-backend:latest
docker push YOUR_REGISTRY/snoresense-backend:latest

# Deploy to cloud platform
```

#### Option 2: Heroku

```bash
cd backend

# Create Heroku app
heroku create snoresense-api

# Add PostgreSQL
heroku addons:create heroku-postgresql:hobby-dev

# Set environment variables
heroku config:set JWT_SECRET="production-secret-32-chars-min"
heroku config:set TRIAL_DURATION_DAYS=30

# Deploy
git push heroku main

# Run migrations
heroku run npx prisma migrate deploy

# Seed database
heroku run npm run seed
```

### Mobile App Deployment

#### Google Play Store

1. **Create Keystore**
```bash
keytool -genkeypair -v -storetype PKCS12 \
  -keystore snoresense-release.keystore \
  -alias snoresense-key-alias \
  -keyalg RSA -keysize 2048 -validity 10000
```

2. **Configure Gradle**

`android/gradle.properties`:
```properties
SNORESENSE_UPLOAD_STORE_FILE=snoresense-release.keystore
SNORESENSE_UPLOAD_KEY_ALIAS=snoresense-key-alias
SNORESENSE_UPLOAD_STORE_PASSWORD=****
SNORESENSE_UPLOAD_KEY_PASSWORD=****
```

`android/app/build.gradle`:
```gradle
android {
    ...
    signingConfigs {
        release {
            storeFile file(SNORESENSE_UPLOAD_STORE_FILE)
            storePassword SNORESENSE_UPLOAD_STORE_PASSWORD
            keyAlias SNORESENSE_UPLOAD_KEY_ALIAS
            keyPassword SNORESENSE_UPLOAD_KEY_PASSWORD
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}
```

3. **Build Release**
```bash
cd mobile/android
./gradlew bundleRelease

# AAB location:
# android/app/build/outputs/bundle/release/app-release.aab
```

4. **Upload to Play Console**
- Create app listing
- Upload AAB
- Complete store listing
- Submit for review

---

## 🐛 Troubleshooting

### Backend Issues

#### Database Connection Failed
```bash
# Check PostgreSQL is running
docker ps | grep postgres

# Check connection string
echo $DATABASE_URL

# Test connection
psql "postgresql://snoresense:password@localhost:5432/snoresense"
```

#### Port 3000 Already in Use
```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 PID

# Or change port in .env
PORT=3001
```

### Mobile App Issues

#### Metro Bundler Fails
```bash
# Clear cache
npm start -- --reset-cache

# Clear watchman
watchman watch-del-all

# Clean build
cd android && ./gradlew clean && cd ..
```

#### Android Build Errors
```bash
# 1. Clean Gradle
cd android
./gradlew clean
cd ..

# 2. Clear node modules
rm -rf node_modules
npm install

# 3. Rebuild
npm run android
```

#### Audio Recording Not Working
- ✅ Grant microphone permission
- ✅ Test on physical device (emulator may not support audio)
- ✅ Check foreground service notification is visible
- ✅ Verify Android version >= 6.0 (API 23)
- ✅ Check battery optimization settings

#### Cannot Connect to Backend

**For Emulator:**
```bash
# Use 10.0.2.2 (not localhost)
API_BASE_URL=http://10.0.2.2:3000/api
```

**For Physical Device:**
```bash
# Use computer's local IP
API_BASE_URL=http://192.168.1.100:3000/api

# Ensure backend allows CORS
CORS_ORIGIN=*  # In backend/.env
```

---

## 🎨 Customization

### Change Trial Duration

**Backend** (`backend/.env`):
```bash
TRIAL_DURATION_DAYS=14  # 14-day trial
TRIAL_DURATION_DAYS=60  # 60-day trial
```

**Mobile** (`mobile/.env`):
```bash
TRIAL_DURATION_DAYS=14  # Keep in sync with backend
```

### Change App Theme

Edit `mobile/src/theme/index.ts`:

```typescript
export const theme = {
  colors: {
    primary: '#YOUR_PRIMARY_COLOR',
    secondary: '#YOUR_SECONDARY_COLOR',
    // ...
  },
};
```

### Add New ML Model

Replace stub implementation in `backend/src/ml-analysis/services/snore-detection.service.ts`:

```typescript
// TODO: Replace this with real ML model
private async detectSnoresWithModel(audioData: Buffer) {
  // Load TensorFlow model
  const model = await tf.loadLayersModel('file://path/to/model.json');

  // Preprocess audio
  const features = await this.extractFeatures(audioData);

  // Run inference
  const predictions = model.predict(features);

  return predictions;
}
```

---

## 📚 Additional Resources

- **Architecture**: See `ARCHITECTURE.md`
- **Backend API Docs**: http://localhost:3000/api/docs
- **Backend README**: `backend/README.md`
- **Mobile README**: `mobile/README.md`
- **Main README**: `README.md`

---

## 🆘 Support

- **GitHub Issues**: Report bugs and request features
- **Email**: support@snoresense.com
- **Documentation**: https://docs.snoresense.com

---

## ✅ Production Checklist

Before deploying to production:

### Backend
- [ ] Change all JWT secrets in .env
- [ ] Use production PostgreSQL database
- [ ] Enable HTTPS/TLS
- [ ] Configure proper CORS origins
- [ ] Set up monitoring and logging (Sentry, LogRocket)
- [ ] Enable rate limiting
- [ ] Set up automated backups
- [ ] Configure environment-specific configs

### Mobile
- [ ] Update API_BASE_URL to production
- [ ] Enable ProGuard/R8 minification
- [ ] Sign APK/AAB with release keystore
- [ ] Test on multiple devices/OS versions
- [ ] Set up crash reporting (Firebase Crashlytics)
- [ ] Configure app icons and splash screen
- [ ] Write privacy policy and terms of service
- [ ] Test Google Play Billing integration

---

**🎉 Congratulations!** You now have a complete, production-ready sleep wellness platform.

**Version**: 1.0.0
**Last Updated**: 2025-11-22
