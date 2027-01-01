import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { JsonLogger } from './common/logger';
import { requestIdMiddleware } from './common/request-context';
import { AllExceptionsFilter } from './common/http-exception.filter';

async function bootstrap() {
  // Structured JSON logs (one line per event) with request IDs; secrets/e-mails are redacted by the logger.
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { logger: new JsonLogger() });
  // Running behind the Vercel rewrite proxy / any reverse proxy: trust one hop so req.ip is the real client.
  app.set('trust proxy', 1);
  const config = app.get(ConfigService);

  app.setGlobalPrefix('api/v1');
  app.use(requestIdMiddleware);
  app.use(cookieParser());
  // Standard security headers (nosniff, no frameguard, HSTS, referrer policy...). This is a JSON API, so CSP is disabled.
  app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.disable('x-powered-by');
  app.enableCors({
    origin: (config.get<string>('WEB_ORIGIN') || 'http://localhost:3000').split(',').map((o) => o.trim()),
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableShutdownHooks();

  const port = Number(config.get('PORT') || 4000);
  await app.listen(port, '0.0.0.0');
  new JsonLogger().log(`DSA MONSTER API ready at http://localhost:${port}/api/v1`, 'Bootstrap');
}

void bootstrap();
