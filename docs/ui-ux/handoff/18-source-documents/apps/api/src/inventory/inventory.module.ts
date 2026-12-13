import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DatabaseModule } from '../database.module';
import { CatalogController, InventoryController } from './inventory.controller';
import { InventoryService } from './inventory.service';

@Module({
  imports: [AuthModule, DatabaseModule],
  controllers: [CatalogController, InventoryController],
  providers: [InventoryService],
})
export class InventoryModule {}
