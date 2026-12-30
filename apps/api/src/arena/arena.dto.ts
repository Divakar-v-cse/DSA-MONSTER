import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

const LANGS = ['python', 'c', 'cpp', 'java', 'javascript'];

export class RunArenaDto {
  @IsIn(LANGS)
  language!: 'python' | 'c' | 'cpp' | 'java' | 'javascript';

  @IsString()
  @MaxLength(80000)
  sourceCode!: string;

  @IsOptional()
  @IsString()
  @MaxLength(8000)
  stdin?: string;
}

export class SubmitArenaDto {
  @IsIn(LANGS)
  language!: 'python' | 'c' | 'cpp' | 'java' | 'javascript';

  @IsString()
  @MaxLength(80000)
  sourceCode!: string;
}
