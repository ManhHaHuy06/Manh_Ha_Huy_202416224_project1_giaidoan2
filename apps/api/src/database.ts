import 'reflect-metadata';
import './config';
import { DataSource } from 'typeorm';
import { Foundation1765584000000 } from './migrations/foundation';

import { Inventory1765670400000 } from './migrations/inventory';

import { Membership1765756800000 } from './migrations/membership';

import { Promotion1765843200000 } from './migrations/promotion';

import { Sales1765929600000 } from './migrations/sales';

import { SalesPointRange1766016000000 } from './migrations/sales-point-range';

import { Delivery1766102400000 } from './migrations/delivery';

import { Pos1766188800000 } from './migrations/pos';

import { PosRequest1766275200000 } from './migrations/pos-request';

import { Support1766361600000 } from './migrations/support';

import { Reviews1766448000000 } from './migrations/reviews';

import { ReportRegistration1766534400000 } from './migrations/report-registration';

export function createDatabase(url: string): DataSource {
  return new DataSource({
    type: 'postgres',
    url,
    migrations: [Foundation1765584000000, Inventory1765670400000, Membership1765756800000, Promotion1765843200000, Sales1765929600000, SalesPointRange1766016000000, Delivery1766102400000, Pos1766188800000, PosRequest1766275200000, Support1766361600000, Reviews1766448000000, ReportRegistration1766534400000],
    synchronize: false,
  });
}
