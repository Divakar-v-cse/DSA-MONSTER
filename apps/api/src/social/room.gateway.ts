import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { RoomsService } from './rooms.service';

@WebSocketGateway({ cors: { origin: true, credentials: true } })
export class RoomGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;
  private readonly logger = new Logger(RoomGateway.name);

  constructor(private readonly rooms: RoomsService) {}

  handleConnection(client: Socket) {
    this.logger.debug(`socket connected ${client.id}`);
  }

  @SubscribeMessage('room:join')
  async join(@ConnectedSocket() client: Socket, @MessageBody() body: { code: string }) {
    if (!body?.code) return { ok: false };
    const code = body.code.toUpperCase();
    await client.join(`room:${code}`);
    try {
      const state = await this.rooms.state(code);
      client.emit('room:update', state);
      return { ok: true };
    } catch {
      return { ok: false };
    }
  }

  @SubscribeMessage('room:leave')
  async leave(@ConnectedSocket() client: Socket, @MessageBody() body: { code: string }) {
    if (body?.code) await client.leave(`room:${body.code.toUpperCase()}`);
    return { ok: true };
  }

  async broadcast(code: string) {
    if (!this.server) return;
    try {
      const state = await this.rooms.state(code);
      this.server.to(`room:${code.toUpperCase()}`).emit('room:update', state);
    } catch {
      /* room may have been deleted */
    }
  }
}
