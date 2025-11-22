# 📱 SnoreSense Mobile App

Production-ready React Native mobile application for sleep monitoring and wellness.

## 🎯 Overview

Android-first mobile app that records snoring audio overnight, analyzes patterns using AI, and provides personalized wellness guidance.

## 🏗️ Architecture

```
mobile/
├── android/                    # Native Android code
│   └── app/src/main/java/.../audiomonitor/
│       ├── AudioMonitorModule.kt      # React Native bridge
│       ├── AudioMonitorPackage.kt     # Package registration
│       └── AudioMonitorService.kt     # Foreground recording service
├── src/
│   ├── components/            # Reusable UI components
│   ├── screens/               # App screens
│   │   ├── Auth/             # Login, Register
│   │   ├── Home/             # Dashboard, Monitor
│   │   ├── History/          # Session history
│   │   ├── Exercises/        # Exercise library
│   │   └── Settings/         # App settings
│   ├── navigation/           # Navigation configuration
│   ├── services/             # API clients
│   ├── store/                # Redux state management
│   │   └── slices/           # Redux slices
│   ├── modules/              # Native module interfaces
│   ├── config/               # App configuration
│   ├── utils/                # Utility functions
│   ├── types/                # TypeScript types
│   └── theme/                # UI theme
├── package.json
├── tsconfig.json
└── babel.config.js
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- JDK 11 or higher
- Android Studio
- Android SDK (API 23+)
- React Native CLI: `npm install -g react-native-cli`

### Installation

```bash
# Install dependencies
npm install

# Install iOS dependencies (if building for iOS)
cd ios && pod install && cd ..

# Copy environment variables
cp .env.example .env
```

### Running the App

#### Android

```bash
# Start Metro bundler
npm start

# In another terminal, run Android
npm run android

# Or directly
npx react-native run-android
```

#### iOS (optional)

```bash
npm run ios
```

### Development

```bash
# Type checking
npm run typescript

# Linting
npm run lint

# Tests
npm test

# Clean build
npm run clean
cd android && ./gradlew clean && cd ..
```

## 🔧 Configuration

### Environment Variables

Create `.env` file:

```bash
# API Configuration
API_BASE_URL=http://10.0.2.2:3000/api  # For Android emulator

# Trial Configuration
TRIAL_DURATION_DAYS=30

# Audio Configuration
AUDIO_SAMPLE_RATE=44100
AUDIO_CHANNELS=1
MAX_SESSION_DURATION=36000  # 10 hours
```

### Connecting to Backend

**Android Emulator:**
- Use `http://10.0.2.2:3000/api` (emulator's loopback to host)

**Physical Device:**
- Use your computer's local IP (e.g., `http://192.168.1.100:3000/api`)
- Or deploy backend to cloud and use public URL

## 📱 Native Features

### Audio Recording Module

The app includes a custom Kotlin module for background audio recording:

**Features:**
- ✅ Foreground service (works with screen off)
- ✅ Wake lock (prevents CPU sleep)
- ✅ Configurable sample rate, channels, duration
- ✅ AAC encoding
- ✅ Local encrypted storage

**Usage:**

```typescript
import AudioMonitor from './modules/AudioMonitor';

// Start recording
await AudioMonitor.startSession({
  sampleRate: 44100,
  channels: 1,
  maxDuration: 36000,
});

// Stop recording
await AudioMonitor.stopSession();

// Get status
const status = await AudioMonitor.getStatus();
console.log(status.isRecording);
```

### Permissions

Required permissions (auto-requested):
- `RECORD_AUDIO` - For audio recording
- `FOREGROUND_SERVICE` - For background recording
- `WAKE_LOCK` - To keep CPU running

## 🗂️ State Management

Using **Redux Toolkit** with slices:

- `authSlice` - User authentication
- `sessionSlice` - Sleep session management
- `trialSlice` - Trial status
- `exerciseSlice` - Exercise progress

**Example:**

```typescript
import { useDispatch, useSelector } from 'react-redux';
import { login } from './store/slices/authSlice';

const LoginScreen = () => {
  const dispatch = useDispatch();
  const { isLoading } = useSelector(state => state.auth);

  const handleLogin = async () => {
    await dispatch(login({ email, password }));
  };
};
```

## 🌐 API Integration

All API calls go through `apiClient.ts` with:
- ✅ Automatic JWT token handling
- ✅ Token refresh on 401
- ✅ Request/response interceptors
- ✅ Type-safe service methods

**Services:**
- `authService` - Authentication
- `sessionService` - Sleep sessions
- `trialService` - Trial management
- `exerciseService` - Exercises
- `analyticsService` - Analytics

## 🎨 UI/UX

- **Design System**: Material Design 3
- **UI Library**: React Native Paper
- **Navigation**: React Navigation 6
- **Theme**: Customizable in `src/theme/`

### Color Scheme

```typescript
{
  primary: '#4A90E2',    // Calming blue
  secondary: '#7B68EE',  // Soft purple
  error: '#E74C3C',
  success: '#2ECC71',
}
```

## 🧪 Testing

```bash
# Run tests
npm test

# With coverage
npm test -- --coverage

# Watch mode
npm test -- --watch
```

### Test Structure

```
__tests__/
├── components/
├── screens/
├── services/
└── utils/
```

## 🔒 Security

### Data Protection

- **Tokens**: Stored in encrypted storage (`react-native-encrypted-storage`)
- **User Data**: AsyncStorage (non-sensitive)
- **Audio Files**: Local encrypted storage
- **API Calls**: HTTPS only in production

### Best Practices

✅ Never commit `.env` file
✅ Use environment-specific configs
✅ Validate all user inputs
✅ Handle errors gracefully
✅ Log out on token expiry

## 📦 Building for Production

### Android APK

```bash
cd android
./gradlew assembleRelease
```

APK location: `android/app/build/outputs/apk/release/app-release.apk`

### Android App Bundle (AAB)

```bash
cd android
./gradlew bundleRelease
```

AAB location: `android/app/build/outputs/bundle/release/app-release.aab`

### Release Checklist

- [ ] Update version in `android/app/build.gradle`
- [ ] Generate signed APK/AAB with release keystore
- [ ] Test on physical devices
- [ ] Verify permissions
- [ ] Test offline mode
- [ ] Verify API endpoints point to production
- [ ] Enable ProGuard/R8 (minification)

## 🐛 Troubleshooting

### Metro Bundler Issues

```bash
# Clear cache
npm start -- --reset-cache

# Or
npx react-native start --reset-cache
```

### Android Build Errors

```bash
# Clean build
cd android && ./gradlew clean && cd ..

# Rebuild
npm run android
```

### Audio Recording Not Working

1. Check permissions granted
2. Verify foreground service running (notification visible)
3. Test on physical device (not all emulators support audio)
4. Check battery optimization settings

### Cannot Connect to Backend

1. Verify backend is running
2. Check API_BASE_URL in `.env`
3. For emulator: use `10.0.2.2` not `localhost`
4. For device: use computer's local IP
5. Ensure firewall allows connections

## 🚀 Deployment

### Google Play Store

1. **Create Release Build**
   ```bash
   cd android
   ./gradlew bundleRelease
   ```

2. **Sign the Bundle**
   - Generate upload keystore
   - Configure `android/gradle.properties`
   - Sign with `jarsigner` or Android Studio

3. **Upload to Play Console**
   - Create app listing
   - Upload AAB file
   - Complete store listing
   - Submit for review

### Internal Testing

Use **Firebase App Distribution** for beta testing:

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Deploy
firebase appdistribution:distribute \
  android/app/build/outputs/apk/release/app-release.apk \
  --app YOUR_APP_ID \
  --groups testers
```

## 📊 Performance Optimization

- Use `React.memo()` for expensive components
- Implement `useMemo()` and `useCallback()` hooks
- Lazy load screens with `React.lazy()`
- Optimize images (use WebP format)
- Enable Hermes JavaScript engine

### Enable Hermes

In `android/app/build.gradle`:

```gradle
project.ext.react = [
    enableHermes: true
]
```

## 🔄 Updates & Maintenance

### Over-the-Air (OTA) Updates

Consider using **CodePush** for instant updates:

```bash
npm install -g appcenter-cli
appcenter codepush release-react -a SnoreSense/Android
```

## 📄 License

Proprietary - All rights reserved

## 🆘 Support

- **Issues**: GitHub Issues
- **Email**: support@snoresense.com
- **Docs**: See main [project README](../README.md)

---

Built with ❤️ for better sleep

**Version**: 1.0.0
