import {
  Body, Controller, Get, HttpCode, HttpException, Param, Post, Req, Res, UnauthorizedException,
} from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { LoginInput, PasswordInput } from './types';

import { sessionCookie, cookieOptions, issueCsrf, checkCsrf, readSession } from './browser-security';

const eightHoursMs = 8 * 60 * 60 * 1000;

@ApiTags('AUTH')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Get('csrf')
  csrf(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return issueCsrf(req, res, readSession(req));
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
    return this.auth.me(readSession(req));
  }

  @ApiCookieAuth()
  @Get('landing/:role')
  landing(@Param('role') role: string, @Req() req: Request) {
    return this.auth.landing(readSession(req), role);
  }

  @ApiCookieAuth()
  @Get('accounts/:id')
  ownAccount(@Param('id') id: string, @Req() req: Request) {
    return this.auth.ownAccount(readSession(req), id);
  }

  @ApiCookieAuth()
  @Post('activity')
  @HttpCode(204)
  activity(@Req() req: Request) {
    checkCsrf(req);
    return this.auth.activity(readSession(req));
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    checkCsrf(req);
    await this.auth.logout(readSession(req));
    res.clearCookie(sessionCookie, cookieOptions(req));
    issueCsrf(req, res);
  }

  @ApiCookieAuth()
  @Post('password')
  @HttpCode(204)
  async changePassword(@Body() input: PasswordInput, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    checkCsrf(req);
    await this.auth.changePassword(readSession(req), input);
    res.clearCookie(sessionCookie, cookieOptions(req));
    issueCsrf(req, res);
  }
}
