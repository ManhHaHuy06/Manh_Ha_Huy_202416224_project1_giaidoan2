import {
  Body, Controller, ForbiddenException, Get, HttpCode, HttpException, Param, Post, Req, Res, UnauthorizedException,
} from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { Request, Response } from 'express';
import { required } from '../config';
import { AuthService } from './auth.service';
import { LoginInput, PasswordInput } from './types';

const sessionCookie = 'crm_session';
const csrfCookie = 'crm_csrf';
const eightHoursMs = 8 * 60 * 60 * 1000;

function cookie(req: Request, name: string): string | undefined {
  return req.headers.cookie?.split(';').map(value => value.trim())
    .find(value => value.startsWith(name + '='))?.slice(name.length + 1);
}

function signature(nonce: string, session: string | undefined) {
  const key = required('SESSION_SECRET');
  if (key.length < 32) throw new Error('SESSION_SECRET phải có ít nhất 32 ký tự.');
  return createHmac('sha256', key).update(JSON.stringify([nonce, session ?? 'anonymous'])).digest('hex');
}

function cookieOptions(req: Request) {
  return { httpOnly: true, sameSite: 'lax' as const, secure: req.secure, path: '/' };
}

function issueCsrf(req: Request, res: Response, session?: string) {
  const nonce = randomBytes(32).toString('hex');
  const proof = nonce + '.' + signature(nonce, session);
  res.cookie(csrfCookie, proof, cookieOptions(req));
  res.setHeader('Cache-Control', 'no-store');
  return { proof };
}

function checkCsrf(req: Request) {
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

@ApiTags('AUTH')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Get('csrf')
  csrf(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return issueCsrf(req, res, cookie(req, sessionCookie));
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() input: LoginInput, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    checkCsrf(req);
    const result = await this.auth.login(input, req.ip ?? 'unknown');
    if (result.kind === 'limited') {
      res.setHeader('Retry-After', result.retryAfter);
      throw new HttpException('Tạm thời chưa thể đăng nhập. Vui lòng thử lại sau.', 429);
    }
    if (result.kind === 'denied') throw new UnauthorizedException('Thông tin đăng nhập không hợp lệ.');
    res.cookie(sessionCookie, result.token, { ...cookieOptions(req), maxAge: eightHoursMs });
    issueCsrf(req, res, result.token);
    return result.account;
  }

  @ApiCookieAuth()
  @Get('me')
  me(@Req() req: Request) {
    return this.auth.me(cookie(req, sessionCookie));
  }

  @ApiCookieAuth()
  @Get('landing/:role')
  landing(@Param('role') role: string, @Req() req: Request) {
    return this.auth.landing(cookie(req, sessionCookie), role);
  }

  @ApiCookieAuth()
  @Get('accounts/:id')
  ownAccount(@Param('id') id: string, @Req() req: Request) {
    return this.auth.ownAccount(cookie(req, sessionCookie), id);
  }

  @ApiCookieAuth()
  @Post('activity')
  @HttpCode(204)
  activity(@Req() req: Request) {
    checkCsrf(req);
    return this.auth.activity(cookie(req, sessionCookie));
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    checkCsrf(req);
    await this.auth.logout(cookie(req, sessionCookie));
    res.clearCookie(sessionCookie, cookieOptions(req));
    issueCsrf(req, res);
  }

  @ApiCookieAuth()
  @Post('password')
  @HttpCode(204)
  async changePassword(@Body() input: PasswordInput, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    checkCsrf(req);
    await this.auth.changePassword(cookie(req, sessionCookie), input);
    res.clearCookie(sessionCookie, cookieOptions(req));
    issueCsrf(req, res);
  }
}
