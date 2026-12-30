import { ArrayMaxSize, IsArray, IsBoolean, IsIn, IsInt, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';

export class AnswerDto {
  @IsInt()
  answer!: number;
}

export class ReadingCheckDto {
  @IsArray()
  @ArrayMaxSize(6)
  @IsInt({ each: true })
  answers!: number[];

  @IsOptional()
  @IsIn(['en', 'kn'])
  lang?: 'en' | 'kn';
}

export class LessonRunDto {
  @IsString()
  @MaxLength(80000)
  code!: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  stdin?: string;
}

export class ProblemSubmitDto {
  @IsString()
  @MaxLength(80000)
  code!: string;

  @IsOptional()
  @IsObject()
  integrity?: Record<string, unknown>;
}

export class MasteryAttemptDto {
  @IsArray()
  @ArrayMaxSize(20)
  answers!: number[];
}

export class ExamEventDto {
  @IsIn(['TAB_HIDDEN', 'WINDOW_BLUR', 'FULLSCREEN_EXIT', 'FULLSCREEN_ENTER', 'PASTE_BLOCKED', 'COPY_BLOCKED', 'RESUME', 'WARNING', 'SAVE'])
  type!: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  detail?: string;

  @IsOptional()
  @IsArray()
  answers?: (number | string | null)[];
}

export class ExamSubmitDto {
  @IsArray()
  answers!: (number | string | null)[];

  @IsOptional()
  @IsBoolean()
  auto?: boolean;
}

export class AiHelpDto {
  @IsString()
  topicSlug!: string;

  @IsOptional()
  @IsString()
  problemSlug?: string;

  @IsIn(['simpler', 'example', 'why', 'hint', 'ask'])
  mode!: 'simpler' | 'example' | 'why' | 'hint' | 'ask';

  @IsOptional()
  @IsString()
  @MaxLength(800)
  message?: string;

  @IsOptional()
  @IsInt()
  hintIndex?: number;

  @IsOptional()
  @IsIn(['en', 'kn'])
  lang?: 'en' | 'kn';
}

export class AdminUpdateLevelDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() titleKn?: string;
  @IsOptional() @IsString() tagline?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() descriptionKn?: string;
  @IsOptional() @IsString() color?: string;
  @IsOptional() @IsString() color2?: string;
  @IsOptional() @IsString() icon?: string;
  @IsOptional() @IsInt() xpReward?: number;
  @IsOptional() @IsString() evolutionStage?: string;
  @IsOptional() @IsBoolean() published?: boolean;
}

export class AdminCreateModuleDto {
  @IsString() levelId!: string;
  @IsInt() order!: number;
  @IsString() title!: string;
  @IsOptional() @IsString() titleKn?: string;
  @IsOptional() @IsString() description?: string;
}

export class AdminUpdateModuleDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() titleKn?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsInt() order?: number;
}

export class AdminUpdateTopicDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() titleKn?: string;
  @IsOptional() @IsString() summary?: string;
  @IsOptional() @IsString() summaryKn?: string;
  @IsOptional() @IsInt() minutes?: number;
  @IsOptional() @IsInt() xpReward?: number;
  @IsOptional() @IsInt() evolutionPoints?: number;
  @IsOptional() @IsBoolean() published?: boolean;
  @IsOptional() @IsObject() content?: Record<string, unknown>;
}

export class AdminCreateTopicDto {
  @IsString() levelId!: string;
  @IsString() moduleId!: string;
  @IsString() slug!: string;
  @IsInt() order!: number;
  @IsString() title!: string;
  @IsOptional() @IsString() titleKn?: string;
  @IsOptional() @IsString() summary?: string;
  @IsOptional() @IsObject() content?: Record<string, unknown>;
}

export class AdminUpdateExamDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() titleKn?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsInt() durationMinutes?: number;
  @IsOptional() @IsInt() passPercent?: number;
  @IsOptional() @IsInt() maxViolations?: number;
  @IsOptional() @IsIn(['WARN_ONLY', 'PAUSE', 'AUTO_SUBMIT']) violationPolicy?: 'WARN_ONLY' | 'PAUSE' | 'AUTO_SUBMIT';
  @IsOptional() @IsBoolean() published?: boolean;
  @IsOptional() @IsArray() questions?: unknown[];
}

export class AdminUpdateProblemDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() titleKn?: string;
  @IsOptional() @IsIn(['EASY', 'MEDIUM', 'HARD']) difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  @IsOptional() @IsString() statement?: string;
  @IsOptional() @IsString() statementKn?: string;
  @IsOptional() @IsString() inputFormat?: string;
  @IsOptional() @IsString() outputFormat?: string;
  @IsOptional() @IsString() constraints?: string;
  @IsOptional() @IsArray() examples?: unknown[];
  @IsOptional() @IsArray() hints?: unknown[];
  @IsOptional() @IsString() starterCode?: string;
  @IsOptional() @IsInt() xpReward?: number;
  @IsOptional() @IsBoolean() published?: boolean;
  @IsOptional() @IsArray() tests?: unknown[];
}

export class AdminCreateProblemDto {
  @IsIn(['INDEPENDENT', 'LOGIC']) kind!: 'INDEPENDENT' | 'LOGIC';
  @IsString() slug!: string;
  @IsString() title!: string;
  @IsOptional() @IsString() titleKn?: string;
  @IsOptional() @IsIn(['EASY', 'MEDIUM', 'HARD']) difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  @IsString() statement!: string;
  @IsOptional() @IsString() statementKn?: string;
  @IsOptional() @IsString() inputFormat?: string;
  @IsOptional() @IsString() outputFormat?: string;
  @IsOptional() @IsString() constraints?: string;
  @IsOptional() @IsArray() examples?: unknown[];
  @IsOptional() @IsArray() hints?: unknown[];
  @IsOptional() @IsString() starterCode?: string;
  @IsOptional() @IsInt() order?: number;
  @IsOptional() @IsArray() tests?: unknown[];
}

export class PracticeDto {
  @IsString()
  topicSlug!: string;

  @IsOptional()
  @IsIn(['en', 'kn'])
  lang?: 'en' | 'kn';
}
