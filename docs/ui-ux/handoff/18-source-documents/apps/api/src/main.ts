import 'reflect-metadata';
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import { Response } from 'express';
import { AppModule } from './app.module';
import { required } from './config';

@Catch()
class ApiErrors implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const status = error instanceof HttpException ? error.getStatus() : 500;
    let message = 'Đã xảy ra lỗi. Vui lòng thử lại.';
    if (error instanceof HttpException && status < 500) {
      const body = error.getResponse();
      const detail = typeof body === 'string' ? body : (body as { message?: unknown }).message;
      if (typeof detail === 'string') message = detail;
    }
    res.status(status).json({ status, message });
  }
}

export async function createApp(): Promise<INestApplication> {
  required('APP_ORIGIN');
  if (required('SESSION_SECRET').length < 32) throw new Error('SESSION_SECRET must contain at least 32 characters');
  const app = await NestFactory.create(AppModule, { logger: ['error', 'warn'] });
  const proxy = process.env.TRUST_PROXY;
  if (proxy) app.getHttpAdapter().getInstance().set('trust proxy', proxy);
  app.setGlobalPrefix('api');
  app.use((_req: unknown, res: Response, next: () => void) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });
  app.useGlobalPipes(new ValidationPipe({
    transform: true, whitelist: true, forbidNonWhitelisted: true,
    exceptionFactory: () => new HttpException('Dữ liệu yêu cầu không hợp lệ.', 400),
  }));
  app.useGlobalFilters(new ApiErrors());
  if (process.env.ENABLE_SWAGGER === 'true') {
    const document = SwaggerModule.createDocument(app, new DocumentBuilder()
      .setTitle('Supermarket CRM').setVersion('1.0').addCookieAuth('crm_session').build());
    SwaggerModule.setup('api/docs', app, document);
  }
  return app;
}

if (require.main === module) {
  void (async () => {
    const app = await createApp();
    await app.listen(Number(process.env.API_PORT ?? 3210), process.env.API_HOST ?? '127.0.0.1');
    const stop = async () => {
      const db = app.get(DataSource);
      await app.close();
      if (db.isInitialized) await db.destroy();
    };
    process.once('SIGTERM', () => void stop());
    process.once('SIGINT', () => void stop());
  })().catch(() => {
    console.error('Không thể khởi động API. Kiểm tra cấu hình và kết nối dữ liệu.');
    process.exitCode = 1;
  });
}
