import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { CurrentUser, AuthUser } from '../common/decorators';
import { MasteryAttemptDto, RunCodeDto, SelectLanguageDto, StageProgressDto, SubmitCodeDto, TeacherCheckDto } from './tracks.dto';
import { TracksService } from './tracks.service';

@Controller('tracks')
export class TracksController {
  constructor(private readonly tracks: TracksService) {}

  @Get('languages')
  languages(@CurrentUser() user: AuthUser) {
    return this.tracks.listLanguages(user.id);
  }

  @Post('select')
  select(@CurrentUser() user: AuthUser, @Body() dto: SelectLanguageDto) {
    return this.tracks.selectLanguage(user.id, dto.language);
  }

  @Get('progress')
  progress(@CurrentUser() user: AuthUser, @Query('lang') lang?: string) {
    return this.tracks.progress(user.id, lang);
  }

  @Get(':lang/roadmap')
  roadmap(@CurrentUser() user: AuthUser, @Param('lang') lang: string) {
    return this.tracks.roadmap(user.id, lang);
  }

  @Get(':lang/topics/:slug')
  openTopic(@CurrentUser() user: AuthUser, @Param('lang') lang: string, @Param('slug') slug: string) {
    return this.tracks.openTopic(user.id, lang, slug);
  }

  @Post(':lang/topics/:slug/progress')
  setStage(
    @CurrentUser() user: AuthUser,
    @Param('lang') lang: string,
    @Param('slug') slug: string,
    @Body() dto: StageProgressDto,
  ) {
    return this.tracks.setStage(user.id, lang, slug, dto);
  }

  @Post(':lang/topics/:slug/run')
  run(@CurrentUser() user: AuthUser, @Param('lang') lang: string, @Param('slug') slug: string, @Body() dto: RunCodeDto) {
    return this.tracks.runCode(user.id, lang, slug, dto);
  }

  @Post(':lang/topics/:slug/submit')
  submit(@CurrentUser() user: AuthUser, @Param('lang') lang: string, @Param('slug') slug: string, @Body() dto: SubmitCodeDto) {
    return this.tracks.submitCode(user.id, lang, slug, dto);
  }

  @Post(':lang/topics/:slug/teacher/check')
  teacherCheck(@CurrentUser() user: AuthUser, @Param('lang') lang: string, @Param('slug') slug: string, @Body() dto: TeacherCheckDto) {
    return this.tracks.teacherCheck(user.id, lang, slug, dto);
  }

  @Post(':lang/topics/:slug/mastery/attempt')
  masteryAttempt(@CurrentUser() user: AuthUser, @Param('lang') lang: string, @Param('slug') slug: string, @Body() dto: MasteryAttemptDto) {
    return this.tracks.attemptMastery(user.id, lang, slug, dto);
  }

  @Post(':lang/topics/:slug/complete')
  complete(@CurrentUser() user: AuthUser, @Param('lang') lang: string, @Param('slug') slug: string) {
    return this.tracks.completeTopic(user.id, lang, slug);
  }
}
