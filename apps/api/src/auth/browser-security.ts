import { ForbiddenException } from '@nestjs/common';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { Request, Response } from 'express';
import { required } from '../config';

export const sessionCookie = 'crm_session';
const csrfCookie = 'crm_csrf';

function cookie(req: Request, name: string): string | undefined {
  return req.headers.cookie?.split(';').map(value => value.trim())
    .find(value => value.startsWith(name + '='))?.slice(name.length + 1);
}

function signature(nonce: string, session: string | undefined) {
  const key = required('SESSION_SECRET');
  if (key.length < 32) throw new Error('SESSION_SECRET phải có ít nhất 32 ký tự.');
  return createHmac('sha256', key).update(JSON.stringify([nonce, session ?? 'anonymous'])).digest('hex');
}

export function cookieOptions(req: Request) {
  return { httpOnly: true, sameSite: 'lax' as const, secure: req.secure, path: '/' };
}

export function issueCsrf(req: Request, res: Response, session?: string) {
  const nonce = randomBytes(32).toString('hex');
  const proof = nonce + '.' + signature(nonce, session);
  res.cookie(csrfCookie, proof, cookieOptions(req));
  res.setHeader('Cache-Control', 'no-store');
  return { proof };
}

export function checkCsrf(req: Request) {
  const origin = req.get('origin');
  if (origin && origin !== required('APP_ORIGIN')) throw new ForbiddenException('Nguồn yêu cầu không hợp lệ.');
  const proof = req.get('x-csrf-token');
  if (!proof || !/^[a-f0-9]{64}\.[a-f0-9]{64}$/.test(proof) || proof !== cookie(req, csrfCookie)) {
    throw new ForbiddenException('Phiên bảo vệ yêu cầu không hợp lệ.');
  }
  const [nonce, supplied] = proof.split('.');
  if (!timingSafeEqual(Buffer.from(supplied, 'hex'), Buffer.from(signature(nonce, cookie(req, sessionCookie)), 'hex'))) {
    throw new ForbiddenException('Phiên bảo vệ yêu cầu không hợp lệ.');
  }
}

export function readSession(req: Request) { return cookie(req, sessionCookie); }
