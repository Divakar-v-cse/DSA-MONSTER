import { Module } from '@nestjs/common';
import { SocialController } from './social.controller';
import { SocialService } from './social.service';
import { RoomsController } from './rooms.controller';
import { RoomsService } from './rooms.service';
import { RoomGateway } from './room.gateway';

@Module({
  controllers: [SocialController, RoomsController],
  providers: [SocialService, RoomsService, RoomGateway],
  exports: [SocialService, RoomsService, RoomGateway],
})
export class SocialModule {}
