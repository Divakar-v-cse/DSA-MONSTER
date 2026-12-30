import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { IsArray, IsIn, IsOptional } from 'class-validator';
import { LearningService } from './learning.service';
import { AuthUser, CurrentUser } from '../common/decorators';

class CompleteLessonDto {
  @IsArray()
  answers: number[];

  @IsOptional()
  @IsIn(['en', 'kn'])
  language?: 'en' | 'kn';
}

@Controller('learning')
export class LearningController {
  constructor(private readonly learning: LearningService) {}

  @Get('worlds')
  worlds(@CurrentUser() user: AuthUser) {
    return this.learning.listWorlds(user.id);
  }

  @Get('worlds/:slug')
  world(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    return this.learning.getWorld(user.id, slug);
  }

  @Get('lessons/:slug')
  lesson(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    return this.learning.getLesson(user.id, slug, user.role);
  }

  @Post('lessons/:slug/complete')
  complete(@CurrentUser() user: AuthUser, @Param('slug') slug: string, @Body() dto: CompleteLessonDto) {
    return this.learning.completeLesson(user.id, slug, dto.answers, dto.language || 'en', user.role);
  }
}
