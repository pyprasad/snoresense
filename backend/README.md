# SnoreSense Backend API

Production-ready NestJS API server for the SnoreSense sleep wellness platform.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your configuration

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Seed database with exercise data
npm run seed

# Start development server
npm run start:dev
```

The API will be available at `http://localhost:3000`

## 📚 API Documentation

Once running, visit:
- **Swagger UI**: http://localhost:3000/api/docs
- **Health Check**: http://localhost:3000/health

## 🔧 Configuration

### Environment Variables

Key configuration options in `.env`:

```bash
# Trial Duration (CONFIGURABLE)
TRIAL_DURATION_DAYS=30  # Change this to adjust free trial length

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/snoresense"

# JWT Secrets (CHANGE IN PRODUCTION!)
JWT_SECRET="your-secret-key"
REFRESH_TOKEN_SECRET="your-refresh-secret"
```

### Changing Trial Duration

To change the free trial duration, simply update the `TRIAL_DURATION_DAYS` environment variable:

```bash
# 14-day trial
TRIAL_DURATION_DAYS=14

# 60-day trial
TRIAL_DURATION_DAYS=60
```

## 🏗️ Project Structure

```
backend/
├── src/
│   ├── auth/              # Authentication & JWT
│   ├── users/             # User management
│   ├── sessions/          # Sleep session management
│   ├── analytics/         # Analytics and trends
│   ├── trial/             # Trial management
│   ├── subscription/      # Subscription handling
│   ├── exercises/         # Exercise library
│   ├── ml-analysis/       # ML/AI analysis engine
│   │   └── services/      # Individual analysis services
│   ├── common/            # Shared utilities
│   │   └── prisma/        # Prisma service
│   └── health/            # Health check endpoint
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Database seeding
├── test/                  # Integration tests
└── Dockerfile             # Production Docker image
```

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📊 Database Management

```bash
# Create a new migration
npx prisma migrate dev --name migration_name

# Apply migrations
npx prisma migrate deploy

# Reset database (development only!)
npx prisma migrate reset

# Open Prisma Studio (database GUI)
npx prisma studio
```

## 🐳 Docker

### Build Docker Image

```bash
docker build -t snoresense-backend .
```

### Run with Docker Compose

```bash
cd ..  # Go to root directory
docker-compose up
```

This starts both the database and backend.

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Sessions
- `POST /api/sessions/start` - Start sleep monitoring
- `POST /api/sessions/:id/stop` - Stop monitoring
- `GET /api/sessions/:id` - Get session details
- `GET /api/sessions` - Get session history
- `DELETE /api/sessions/:id` - Delete session

### Analytics
- `GET /api/analytics/weekly` - Weekly statistics
- `GET /api/analytics/monthly` - Monthly statistics
- `GET /api/analytics/progress` - Progress over time

### Trial & Subscription
- `GET /api/trial/status` - Get trial status
- `GET /api/trial/config` - Get trial configuration
- `GET /api/subscription/status` - Get subscription status
- `GET /api/subscription/pricing` - Get pricing info
- `POST /api/subscription/activate` - Activate subscription

### Exercises
- `GET /api/exercises` - Get all exercises
- `GET /api/exercises/category/:category` - Filter by category
- `GET /api/exercises/plans` - Get exercise plans
- `POST /api/exercises/complete` - Mark exercise complete
- `GET /api/exercises/progress` - Get user progress
- `GET /api/exercises/stats` - Get exercise statistics

## 🔐 Security

### Production Checklist
- ✅ Change all default secrets in `.env`
- ✅ Enable HTTPS/TLS
- ✅ Configure CORS properly
- ✅ Set up rate limiting (already configured)
- ✅ Use strong JWT secrets (min 32 characters)
- ✅ Enable database connection pooling
- ✅ Set up monitoring and logging
- ✅ Configure firewall rules

## 🚢 Deployment

### Environment Setup

1. Set up PostgreSQL database
2. Configure environment variables
3. Run migrations: `npx prisma migrate deploy`
4. Seed database: `npm run seed`
5. Build: `npm run build`
6. Start: `npm run start:prod`

### Using Docker

```bash
# Build
docker build -t snoresense-backend:latest .

# Run
docker run -p 3000:3000 \
  -e DATABASE_URL="your-db-url" \
  -e JWT_SECRET="your-secret" \
  snoresense-backend:latest
```

### Cloud Platforms

#### AWS ECS
- Use provided Dockerfile
- Set up RDS PostgreSQL
- Configure secrets in AWS Secrets Manager

#### Google Cloud Run
- Build and push to Container Registry
- Deploy with Cloud SQL PostgreSQL
- Configure secrets in Secret Manager

#### Heroku
```bash
heroku create snoresense-api
heroku addons:create heroku-postgresql:hobby-dev
git push heroku main
```

## 📈 Monitoring

### Health Check
```bash
curl http://localhost:3000/health
```

### Database Monitoring
- Use Prisma Studio for visual inspection
- Monitor query performance
- Set up automated backups

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Write/update tests
4. Submit pull request

## 📄 License

Proprietary - All rights reserved

## 🆘 Troubleshooting

### Database Connection Issues
```bash
# Check PostgreSQL is running
psql -U postgres

# Verify DATABASE_URL in .env
# Format: postgresql://USER:PASSWORD@HOST:PORT/DATABASE
```

### Migration Errors
```bash
# Reset database (DEV ONLY)
npx prisma migrate reset

# Force migration
npx prisma migrate deploy --force
```

### Port Already in Use
```bash
# Change PORT in .env
PORT=3001
```

---

For more information, see the main [project README](../README.md).
