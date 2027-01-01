import { Body, Controller, Get, Param, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { AuthUser, CurrentUser, Public } from '../common/decorators';
import { ExamsService } from './exams.service';
import { CertificatesService } from './certificates.service';

/** Student-facing final examination endpoints (authenticated by the global JWT guard). */
@Controller('exams')
export class ExamsController {
  constructor(private readonly exams: ExamsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.exams.list(user.id);
  }

  @Get(':slug')
  detail(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    return this.exams.detail(user.id, slug);
  }

  @Post(':slug/start')
  start(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    return this.exams.start(user.id, slug);
  }

  @Post(':slug/submit')
  submit(@CurrentUser() user: AuthUser, @Param('slug') slug: string, @Body() body: any) {
    return this.exams.submit(user.id, slug, body);
  }

  @Get(':slug/attempts')
  attempts(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    return this.exams.myAttempts(user.id, slug);
  }
}

/** The signed-in student's own certificates. */
@Controller('certificates')
export class CertificatesController {
  constructor(private readonly certs: CertificatesService) {}

  @Get()
  mine(@CurrentUser() user: AuthUser) {
    return this.certs.myCertificates(user.id);
  }
}

/** Public certificate verification — no authentication, returns only the minimum public fields. */
@Public()
@Controller('verify')
export class VerifyController {
  constructor(private readonly certs: CertificatesService) {}

  @Get(':code')
  verify(@Param('code') code: string) {
    return this.certs.publicVerify(code);
  }

  @Get(':code/pdf')
  async pdf(@Param('code') code: string, @Res() res: Response) {
    const { buffer, code: c } = await this.certs.publicPdf(code);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="DSA-MONSTER-Certificate-${c}.pdf"`);
    res.setHeader('Cache-Control', 'no-store');
    res.send(buffer);
  }

  @Get(':code/qr')
  async qr(@Param('code') code: string, @Res() res: Response) {
    const buffer = await this.certs.publicQr(code);
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(buffer);
  }
}
