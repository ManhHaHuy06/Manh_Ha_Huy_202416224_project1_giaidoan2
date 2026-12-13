import { Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { required } from './config';
import { createDatabase } from './database';

@Module({
  providers: [{ provide: DataSource, useFactory: () => createDatabase(required('DATABASE_URL')).initialize() }],
  exports: [DataSource],
})
export class DatabaseModule {}
