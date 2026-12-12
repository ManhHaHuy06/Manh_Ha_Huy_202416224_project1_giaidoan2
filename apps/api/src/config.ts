import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { config } from 'dotenv';

for (const path of [resolve('.env'), resolve('../../.env')]) {
  if (existsSync(path)) config({ path, quiet: true });
}

export function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment setting: ${name}`);
  return value;
}
