import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('SnoreSense API (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let userId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    app.setGlobalPrefix('api');

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Health Check', () => {
    it('/health (GET)', () => {
      return request(app.getHttpServer())
        .get('/health')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('status', 'ok');
          expect(res.body).toHaveProperty('service', 'snoresense-api');
        });
    });
  });

  describe('Authentication', () => {
    const testUser = {
      email: `test-${Date.now()}@example.com`,
      password: 'TestPassword123!',
      fullName: 'Test User',
    };

    it('/api/auth/register (POST) - should register new user', () => {
      return request(app.getHttpServer())
        .post('/api/auth/register')
        .send(testUser)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('user');
          expect(res.body).toHaveProperty('accessToken');
          expect(res.body).toHaveProperty('refreshToken');
          expect(res.body.user.email).toBe(testUser.email);

          accessToken = res.body.accessToken;
          userId = res.body.user.id;
        });
    });

    it('/api/auth/register (POST) - should fail with duplicate email', () => {
      return request(app.getHttpServer())
        .post('/api/auth/register')
        .send(testUser)
        .expect(409);
    });

    it('/api/auth/login (POST) - should login successfully', () => {
      return request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('accessToken');
        });
    });

    it('/api/auth/me (GET) - should return current user', () => {
      return request(app.getHttpServer())
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.email).toBe(testUser.email);
        });
    });
  });

  describe('Trial Management', () => {
    it('/api/trial/config (GET) - should return trial configuration', () => {
      return request(app.getHttpServer())
        .get('/api/trial/config')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('durationDays');
          expect(res.body.durationDays).toBe(30);
        });
    });

    it('/api/trial/status (GET) - should return trial status', () => {
      return request(app.getHttpServer())
        .get('/api/trial/status')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('status');
          expect(res.body).toHaveProperty('daysRemaining');
          expect(res.body.isTrialActive).toBe(true);
        });
    });
  });

  describe('Sessions', () => {
    let sessionId: string;

    it('/api/sessions/start (POST) - should start new session', () => {
      return request(app.getHttpServer())
        .post('/api/sessions/start')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({})
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.status).toBe('RECORDING');
          sessionId = res.body.id;
        });
    });

    it('/api/sessions (GET) - should return session history', () => {
      return request(app.getHttpServer())
        .get('/api/sessions')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('sessions');
          expect(res.body.sessions.length).toBeGreaterThan(0);
        });
    });

    it('/api/sessions/:id/stop (POST) - should stop session', () => {
      return request(app.getHttpServer())
        .post(`/api/sessions/${sessionId}/stop`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({})
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('endTime');
        });
    });
  });

  describe('Exercises', () => {
    it('/api/exercises (GET) - should return exercise library', () => {
      return request(app.getHttpServer())
        .get('/api/exercises')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
        });
    });

    it('/api/exercises/plans (GET) - should return exercise plans', () => {
      return request(app.getHttpServer())
        .get('/api/exercises/plans')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });
  });
});
