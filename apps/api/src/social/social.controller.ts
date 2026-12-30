import { Body, Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { SocialService } from './social.service';
import { AuthUser, CurrentUser } from '../common/decorators';

class FollowDto {
  @IsString()
  @MinLength(2)
  @MaxLength(30)
  username: string;
}

@Controller('social')
export class SocialController {
  constructor(private readonly social: SocialService) {}

  @Get('friends')
  friends(@CurrentUser() user: AuthUser) {
    return this.social.friends(user.id);
  }

  @Get('suggestions')
  suggestions(@CurrentUser() user: AuthUser) {
    return this.social.suggestions(user.id);
  }

  @Get('search')
  search(@CurrentUser() user: AuthUser, @Query('q') q = '') {
    return this.social.search(user.id, q);
  }

  @Post('follow')
  follow(@CurrentUser() user: AuthUser, @Body() dto: FollowDto) {
    return this.social.follow(user.id, dto.username);
  }

  @Delete('follow/:id')
  unfollow(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.social.unfollow(user.id, id);
  }
}
