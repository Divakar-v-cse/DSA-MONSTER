import { ArrayMaxSize, IsArray, IsIn, IsInt, IsObject, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class SelectLanguageDto {
  @IsString()
  language!: string;
}

export class StageProgressDto {
  @IsIn(['concept', 'visual', 'code', 'practice'])
  stage!: 'concept' | 'visual' | 'code' | 'practice';

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(2)
  attempts?: { exercise: number; text: string }[];
}

export class RunCodeDto {
  @IsString()
  problem!: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsString()
  @MaxLength(80000)
  sourceCode!: string;
}

export class SubmitCodeDto extends RunCodeDto {
  @IsOptional()
  @IsObject()
  integrity?: { bulkInsertions?: number; pastesBlocked?: number; focusLost?: number; elapsedMs?: number };
}

export class TeacherCheckDto {
  @IsInt()
  @Min(0)
  answer!: number;
}

export class MasteryAttemptDto {
  @IsArray()
  @ArrayMaxSize(20)
  @IsInt({ each: true })
  answers!: number[];
}
