import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { Allow, IsArray, IsBoolean, IsIn, IsInt, IsNumber, IsObject, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { Role } from '@prisma/client';
import { AdminService } from './admin.service';
import { AuthUser, CurrentUser, Roles } from '../common/decorators';

class UpdateStudentDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(60) name?: string;
  @IsOptional() @IsString() @MaxLength(120) college?: string;
  @IsOptional() @IsString() @MinLength(3) @MaxLength(20) username?: string;
  @IsOptional() @IsIn(['STUDENT', 'ADMIN']) role?: 'STUDENT' | 'ADMIN';
  @IsOptional() @IsNumber() @Min(0) @Max(1000000) xp?: number;
  @IsOptional() @IsNumber() @Min(0) @Max(1000000) coins?: number;
  @IsOptional() @IsNumber() @Min(0) @Max(10000) streak?: number;
}

class UpdateWorldDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() titleKn?: string;
  @IsOptional() @IsString() subtitle?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() descriptionKn?: string;
  @IsOptional() @IsString() accent?: string;
  @IsOptional() @IsString() accent2?: string;
  @IsOptional() @IsString() icon?: string;
  @IsOptional() @IsInt() @Min(1) @Max(100) minLevel?: number;
  @IsOptional() @IsInt() @Min(1) @Max(100) estimatedHours?: number;
  @IsOptional() @IsInt() @Min(1) @Max(100) order?: number;
  @IsOptional() @IsBoolean() published?: boolean;
  @IsOptional() @IsArray() @IsString({ each: true }) tags?: string[];
}

class UpdateLessonDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() titleKn?: string;
  @IsOptional() @IsString() summary?: string;
  @IsOptional() @IsString() summaryKn?: string;
  @IsOptional() @IsInt() @Min(0) @Max(5000) xpReward?: number;
  @IsOptional() @IsInt() @Min(1) @Max(600) minutes?: number;
  @IsOptional() @IsInt() @Min(1) @Max(100) order?: number;
  @IsOptional() @IsBoolean() published?: boolean;
  @IsOptional() @IsObject() content?: Record<string, any>;
  @IsOptional() @IsString() hookEn?: string;
  @IsOptional() @IsString() hookKn?: string;
}

class ProblemDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(80) slug?: string;
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() titleKn?: string;
  @IsOptional() @IsIn(['EASY', 'MEDIUM', 'HARD']) difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  @IsOptional() @IsString() statement?: string;
  @IsOptional() @IsString() statementKn?: string;
  @IsOptional() @IsString() inputFormat?: string;
  @IsOptional() @IsString() outputFormat?: string;
  @IsOptional() @IsString() constraints?: string;
  @IsOptional() @IsString() editorial?: string;
  @IsOptional() @IsString() worldId?: string;
  @IsOptional() @IsInt() @Min(0) @Max(5000) xpReward?: number;
  @IsOptional() @IsInt() @Min(0) @Max(1000) order?: number;
  @IsOptional() @IsInt() @Min(500) @Max(20000) timeLimitMs?: number;
  @IsOptional() @IsInt() @Min(16) @Max(1024) memoryLimitMb?: number;
  @IsOptional() @IsBoolean() isBoss?: boolean;
  @IsOptional() @IsBoolean() isDaily?: boolean;
  @IsOptional() @IsBoolean() published?: boolean;
  @IsOptional() @IsArray() @IsString({ each: true }) topics?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) hints?: string[];
  @IsOptional() @IsObject() starterCode?: Record<string, string>;
  @IsOptional() @IsArray() examples?: any[];
  @IsOptional() @IsArray() tests?: any[];
}

class UpdateBossDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsInt() @Min(1) @Max(100) requiredLevel?: number;
  @IsOptional() @IsInt() @Min(0) @Max(5000) xpReward?: number;
}

class SettingsDto {
  @IsOptional() @IsObject() xp?: Record<string, any>;
  @IsOptional() @IsObject() ai?: Record<string, any>;
  @IsOptional() @IsObject() platform?: Record<string, any>;
}

@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('overview')
  overview() {
    return this.admin.overview();
  }

  @Get('students')
  students(@Query('q') q = '', @Query('page') page?: string, @Query('limit') limit?: string) {
    return this.admin.students(q, page ? Number(page) : 1, limit ? Number(limit) : 12);
  }

  @Patch('students/:id')
  updateStudent(@CurrentUser() actor: AuthUser, @Param('id') id: string, @Body() dto: UpdateStudentDto) {
    return this.admin.updateStudent(id, dto, actor.id);
  }

  @Get('worlds')
  worlds() {
    return this.admin.worlds();
  }

  @Patch('worlds/:id')
  updateWorld(@Param('id') id: string, @Body() dto: UpdateWorldDto) {
    return this.admin.updateWorld(id, dto);
  }

  @Get('lessons')
  lessons() {
    return this.admin.lessons();
  }

  @Get('lessons/:id')
  lesson(@Param('id') id: string) {
    return this.admin.lesson(id);
  }

  @Patch('lessons/:id')
  updateLesson(@Param('id') id: string, @Body() dto: UpdateLessonDto) {
    return this.admin.updateLesson(id, dto);
  }

  @Get('problems')
  problems() {
    return this.admin.problems();
  }

  @Post('problems')
  createProblem(@Body() dto: ProblemDto) {
    return this.admin.createProblem(dto);
  }

  @Patch('problems/:id')
  updateProblem(@Param('id') id: string, @Body() dto: ProblemDto) {
    return this.admin.updateProblem(id, dto);
  }

  @Delete('problems/:id')
  deleteProblem(@Param('id') id: string) {
    return this.admin.deleteProblem(id);
  }

  @Get('bosses')
  bosses() {
    return this.admin.bosses();
  }

  @Patch('bosses/:id')
  updateBoss(@Param('id') id: string, @Body() dto: UpdateBossDto) {
    return this.admin.updateBoss(id, dto);
  }

  @Get('settings')
  settings() {
    return this.admin.settings();
  }

  @Patch('settings')
  updateSettings(@Body() dto: SettingsDto) {
    return this.admin.updateSettings(dto);
  }
}
