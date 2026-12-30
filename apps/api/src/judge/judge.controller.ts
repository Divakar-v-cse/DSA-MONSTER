import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { JudgeService } from './judge.service';
import { AuthUser, CurrentUser } from '../common/decorators';

class ExecuteDto {
  @IsString()
  @MinLength(2)
  slug: string;

  @IsIn(['python', 'javascript', 'cpp', 'c', 'java'])
  language: 'python' | 'javascript' | 'cpp' | 'c' | 'java';

  @IsString()
  @MinLength(1)
  @MaxLength(80000)
  sourceCode: string;
}

class PlaygroundDto {
  @IsIn(['python', 'javascript', 'cpp', 'c', 'java'])
  language: 'python' | 'javascript' | 'cpp' | 'c' | 'java';

  @IsString()
  @MinLength(1)
  @MaxLength(80000)
  sourceCode: string;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  stdin?: string;
}

@Controller('judge')
export class JudgeController {
  constructor(private readonly judge: JudgeService) {}

  @Get('runtime')
  runtime() {
    return this.judge.runtimeInfo();
  }

  @Post('run')
  run(@CurrentUser() user: AuthUser, @Body() dto: ExecuteDto) {
    return this.judge.run(user.id, dto);
  }

  @Post('submit')
  submit(@CurrentUser() user: AuthUser, @Body() dto: ExecuteDto) {
    return this.judge.submit(user.id, dto);
  }

  @Post('playground')
  playground(@Body() dto: PlaygroundDto) {
    return this.judge.playground(dto);
  }

  @Get('submissions')
  history(@CurrentUser() user: AuthUser, @Query('problemSlug') problemSlug?: string, @Query('limit') limit?: string) {
    return this.judge.history(user.id, problemSlug, limit ? Number(limit) : 20);
  }
}
