import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DatabaseModule } from '../database.module';
import { SupportController } from './support.controller';
import { SupportDispatcher } from './support-dispatcher';
import { SupportService } from './support.service';

@Module({
  imports: [AuthModule, DatabaseModule],
  providers: [SupportService, SupportDispatcher],
  controllers: [SupportController],
})
export class SupportModule {}
