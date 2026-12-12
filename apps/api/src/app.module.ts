import { Controller, Get, Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { required } from './config';
import { createDatabase } from './database';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';

@Controller('health')
class HealthController {
  constructor(private readonly db: DataSource) {}

  @Get()
  async health() {
    await this.db.query('SELECT 1');
    return { status: 'ok' };
  }
}

@Module({
  controllers: [AuthController, HealthController],
  providers: [AuthService, {
    provide: DataSource,
    useFactory: () => createDatabase(required('DATABASE_URL')).initialize(),
  }],
})
export class AppModule {}
