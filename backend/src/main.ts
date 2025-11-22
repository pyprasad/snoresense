import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global prefix for all routes
  app.setGlobalPrefix('api');

  // Enable CORS
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Swagger API documentation
  const config = new DocumentBuilder()
    .setTitle('SnoreSense API')
    .setDescription(
      'Sleep Wellness Platform API - Provides endpoints for sleep monitoring, snore analysis, and wellness guidance.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('auth', 'Authentication endpoints')
    .addTag('users', 'User management')
    .addTag('sessions', 'Sleep session management')
    .addTag('analytics', 'Analytics and insights')
    .addTag('trial', 'Trial management')
    .addTag('subscription', 'Subscription management')
    .addTag('exercises', 'Exercise library and progress')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`
    🌙 SnoreSense API Server Started
    ================================
    🚀 Server:     http://localhost:${port}
    📚 API Docs:   http://localhost:${port}/api/docs
    🏥 Health:     http://localhost:${port}/health
    🔒 Environment: ${process.env.NODE_ENV || 'development'}
    ================================
  `);
}

bootstrap();
