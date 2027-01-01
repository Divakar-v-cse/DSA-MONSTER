import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService, FORGOT_GENERIC } from './auth.service';
import { ForgotPasswordDto, LoginDto, RegisterDto, ResetPasswordDto, VerifyEmailConfirmDto } from './auth.dto';
import { CurrentUser, Public, AuthUser } from '../common/decorators';
import { AuthThrottleGuard } from './auth-throttle.guard';
import { clientIp } from '../portal/portal.util';

const COOKIE = 'dsa_token';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  private setCookie(res: Response, token: string) {
    // HttpOnly + SameSite=Lax (blocks cross-site form POSTs) + Secure in production; new token on every login (no session fixation).
    res.cookie(COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });
  }

  @Public()
  @UseGuards(AuthThrottleGuard)
  @Post('register')
  async register(@Body() dto: RegisterDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.register(dto, clientIp(req));
    this.setCookie(res, result.accessToken);
    return result;
  }

  @Public()
  @UseGuards(AuthThrottleGuard)
  @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.login(dto);
    this.setCookie(res, result.accessToken);
    return result;
  }

  @Public()
  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(COOKIE, { path: '/' });
    return { ok: true };
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id);
  }

  /** Send (or resend) a verification e-mail to the signed-in student. Rate limited per account. */
  @Post('verify-email/request')
  @HttpCode(200)
  requestVerification(@CurrentUser() user: AuthUser, @Req() req: Request) {
    return this.auth.requestVerification(user.id, clientIp(req));
  }

  /** Consume a single-use verification token from the e-mail link. */
  @Public()
  @Post('verify-email/confirm')
  @HttpCode(200)
  confirmEmail(@Body() dto: VerifyEmailConfirmDto, @Req() req: Request) {
    return this.auth.verifyEmail(dto.token, clientIp(req));
  }

  /** Always answers with the same generic message (no account enumeration). */
  @Public()
  @Post('forgot-password')
  @HttpCode(200)
  async forgotPassword(@Body() dto: ForgotPasswordDto, @Req() req: Request) {
    await this.auth.forgotPassword(dto.email, clientIp(req));
    return FORGOT_GENERIC;
  }

  /** Consume a single-use reset token, set the new password and revoke every existing session. */
  @Public()
  @Post('reset-password')
  @HttpCode(200)
  resetPassword(@Body() dto: ResetPasswordDto, @Req() req: Request) {
    return this.auth.resetPassword(dto.token, dto.password, clientIp(req));
  }
}
