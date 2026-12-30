import { Body, Controller, Delete, Get, Post, Query } from '@nestjs/common';
import { IsArray, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { Role } from '@prisma/client';
import { MentorService } from './mentor.service';
import { AuthUser, CurrentUser, Roles } from '../common/decorators';

class ChatDto {
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  message?: string;

  @IsOptional()
  @IsIn(['chat', 'hint', 'explain', 'review', 'interview'])
  mode?: 'chat' | 'hint' | 'explain' | 'review' | 'interview';

  @IsOptional()
  @IsIn(['en', 'kn'])
  language?: 'en' | 'kn';

  @IsOptional()
  @IsString()
  problemSlug?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80000)
  code?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  hintLevel?: number;

  @IsOptional()
  @IsArray()
  history?: { role: string; content: string }[];
}

class DraftDto {
  @IsString()
  @MinLength(3)
  @MaxLength(80)
  topic: string;

  @IsOptional()
  @IsIn(['en', 'kn'])
  language?: 'en' | 'kn';
}

@Controller('mentor')
export class MentorController {
  constructor(private readonly mentor: MentorService) {}

  @Post('chat')
  chat(@CurrentUser() user: AuthUser, @Body() dto: ChatDto) {
    return this.mentor.chat(user.id, dto);
  }

  @Get('insights')
  insights(@CurrentUser() user: AuthUser) {
    return this.mentor.insights(user.id);
  }

  @Get('history')
  history(@CurrentUser() user: AuthUser, @Query('limit') limit?: string) {
    return this.mentor.history(user.id, limit ? Number(limit) : 40);
  }

  @Delete('history')
  clear(@CurrentUser() user: AuthUser) {
    return this.mentor.clearHistory(user.id);
  }

  @Roles(Role.ADMIN)
  @Post('lesson-draft')
  draft(@Body() dto: DraftDto) {
    return this.mentor.draftLesson(dto.topic, dto.language || 'en');
  }
}
