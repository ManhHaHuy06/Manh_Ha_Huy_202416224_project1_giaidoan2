import 'reflect-metadata';
import './config';
import { DataSource } from 'typeorm';
import { Foundation1765584000000 } from './migrations/foundation';

import { Inventory1765670400000 } from './migrations/inventory';

export function createDatabase(url: string): DataSource {
  return new DataSource({
    type: 'postgres',
    url,
    migrations: [Foundation1765584000000, Inventory1765670400000],
    synchronize: false,
  });
}
