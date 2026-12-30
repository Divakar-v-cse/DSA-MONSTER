import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

@Injectable()
export class RoomsService {
  constructor(private readonly prisma: PrismaService) {}

  private newCode() {
    const bytes = randomBytes(6);
    let code = '';
    for (let i = 0; i < 6; i++) code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    return code;
  }

  async listOpen(userId: string) {
    const rooms = await this.prisma.room.findMany({
      where: { status: { in: ['WAITING', 'ONGOING'] } },
      orderBy: { createdAt: 'desc' },
      take: 24,
      include: {
        host: { select: { id: true, name: true, username: true, avatarConfig: true, level: true } },
        problem: { select: { slug: true, title: true, difficulty: true, xpReward: true } },
        participants: { select: { userId: true, team: true, score: true, solvedAt: true } },
      },
    });
    const now = Date.now();
    const out = [];
    for (const r of rooms) {
      let status = r.status;
      if (status === 'ONGOING' && r.endsAt && r.endsAt.getTime() < now) {
        await this.prisma.room.update({ where: { id: r.id }, data: { status: 'FINISHED' } });
        continue;
      }
      out.push({
        id: r.id, code: r.code, mode: r.mode, status, maxPlayers: r.maxPlayers, durationSec: r.durationSec,
        createdAt: r.createdAt, startedAt: r.startedAt, endsAt: r.endsAt, host: r.host, problem: r.problem,
        participantCount: r.participants.length, joined: r.participants.some((p) => p.userId === userId),
      });
    }
    return { rooms: out };
  }

  async create(userId: string, dto: { problemSlug: string; mode?: 'SOLO_RACE' | 'TEAM_BATTLE'; maxPlayers?: number; durationSec?: number }) {
    const problem = await this.prisma.problem.findUnique({ where: { slug: dto.problemSlug }, select: { id: true, published: true } });
    if (!problem || !problem.published) throw new NotFoundException('Problem not found');
    const mode = dto.mode === 'TEAM_BATTLE' ? 'TEAM_BATTLE' : 'SOLO_RACE';
    const maxPlayers = mode === 'TEAM_BATTLE' ? Math.min(8, Math.max(4, dto.maxPlayers || 8)) : Math.min(8, Math.max(2, dto.maxPlayers || 8));
    const durationSec = Math.min(3600, Math.max(300, dto.durationSec || 900));
    let code = this.newCode();
    for (let i = 0; i < 5; i++) {
      const exists = await this.prisma.room.findUnique({ where: { code }, select: { id: true } });
      if (!exists) break;
      code = this.newCode();
    }
    const room = await this.prisma.room.create({
      data: {
        code, hostId: userId, problemId: problem.id, mode, maxPlayers, durationSec,
        participants: { create: [{ userId, team: 'A' }] },
      },
    });
    return this.state(room.code, userId);
  }

  async join(userId: string, rawCode: string) {
    const code = rawCode.trim().toUpperCase();
    const room = await this.prisma.room.findUnique({ where: { code }, include: { participants: true } });
    if (!room) throw new NotFoundException('Room not found. Check the invite code.');
    if (room.status === 'FINISHED') throw new BadRequestException('This battle has already finished');
    const already = room.participants.find((p) => p.userId === userId);
    if (already) return this.state(code, userId);
    if (room.participants.length >= room.maxPlayers) throw new BadRequestException('This room is full');
    let team = 'A';
    if (room.mode === 'TEAM_BATTLE') {
      const a = room.participants.filter((p) => p.team === 'A').length;
      const b = room.participants.filter((p) => p.team === 'B').length;
      team = a <= b ? 'A' : 'B';
    }
    await this.prisma.roomParticipant.create({ data: { roomId: room.id, userId, team } });
    return this.state(code, userId);
  }

  async leave(userId: string, rawCode: string) {
    const code = rawCode.trim().toUpperCase();
    const room = await this.prisma.room.findUnique({ where: { code }, include: { participants: true } });
    if (!room) throw new NotFoundException('Room not found');
    const me = room.participants.find((p) => p.userId === userId);
    if (!me) return { ok: true };
    await this.prisma.roomParticipant.delete({ where: { id: me.id } });
    const remaining = room.participants.filter((p) => p.userId !== userId);
    if (room.hostId === userId) {
      if (remaining.length === 0 || room.status === 'WAITING') {
        await this.prisma.room.delete({ where: { id: room.id } });
        return { ok: true, deleted: true };
      }
      await this.prisma.room.update({ where: { id: room.id }, data: { hostId: remaining[0].userId } });
    }
    return { ok: true, deleted: false };
  }

  async start(userId: string, rawCode: string) {
    const code = rawCode.trim().toUpperCase();
    const room = await this.prisma.room.findUnique({ where: { code }, include: { participants: true } });
    if (!room) throw new NotFoundException('Room not found');
    if (room.hostId !== userId) throw new ForbiddenException('Only the room host can start the battle');
    if (room.status !== 'WAITING') throw new BadRequestException('Battle already started or finished');
    const now = new Date();
    await this.prisma.room.update({
      where: { id: room.id },
      data: { status: 'ONGOING', startedAt: now, endsAt: new Date(now.getTime() + room.durationSec * 1000) },
    });
    return this.state(code, userId);
  }

  async finish(userId: string, rawCode: string) {
    const code = rawCode.trim().toUpperCase();
    const room = await this.prisma.room.findUnique({ where: { code } });
    if (!room) throw new NotFoundException('Room not found');
    if (room.hostId !== userId) throw new ForbiddenException('Only the room host can end the battle');
    if (room.status !== 'FINISHED') await this.prisma.room.update({ where: { id: room.id }, data: { status: 'FINISHED' } });
    return this.state(code, userId);
  }

  async markSolved(userId: string, problemSlug: string) {
    const rooms = await this.prisma.room.findMany({
      where: { status: 'ONGOING', problem: { slug: problemSlug }, participants: { some: { userId } } },
      include: { participants: true },
    });
    for (const room of rooms) {
      const me = room.participants.find((p) => p.userId === userId);
      if (!me || me.solvedAt) continue;
      await this.prisma.roomParticipant.update({ where: { id: me.id }, data: { score: { increment: 100 }, solvedAt: new Date() } });
      if (room.mode === 'SOLO_RACE') {
        await this.prisma.room.update({ where: { id: room.id }, data: { status: 'FINISHED' } });
      } else {
        const others = room.participants.filter((p) => p.userId !== userId);
        if (others.length > 0 && others.every((p) => p.solvedAt)) {
          await this.prisma.room.update({ where: { id: room.id }, data: { status: 'FINISHED' } });
        }
      }
    }
  }

  async state(rawCode: string, userId?: string) {
    const code = rawCode.trim().toUpperCase();
    let room = await this.prisma.room.findUnique({
      where: { code },
      include: {
        host: { select: { id: true, name: true, username: true, avatarConfig: true, level: true } },
        problem: {
          include: { testCases: { where: { isSample: true }, orderBy: { order: 'asc' } }, _count: { select: { testCases: true } } },
        },
        participants: {
          orderBy: { joinedAt: 'asc' },
          include: { user: { select: { id: true, name: true, username: true, level: true, avatarConfig: true } } },
        },
      },
    });
    if (!room) throw new NotFoundException('Room not found');
    if (room.status === 'ONGOING' && room.endsAt && room.endsAt.getTime() < Date.now()) {
      room = await this.prisma.room.update({
        where: { id: room.id },
        data: { status: 'FINISHED' },
        include: {
          host: { select: { id: true, name: true, username: true, avatarConfig: true, level: true } },
          problem: { include: { testCases: { where: { isSample: true }, orderBy: { order: 'asc' } }, _count: { select: { testCases: true } } } },
          participants: { orderBy: { joinedAt: 'asc' }, include: { user: { select: { id: true, name: true, username: true, level: true, avatarConfig: true } } } },
        },
      });
    }

    const teamScores = { A: 0, B: 0 };
    for (const p of room.participants) teamScores[p.team as 'A' | 'B'] += p.score;
    let winnerTeam: string | null = null;
    let winnerIds: string[] = [];
    if (room.status === 'FINISHED') {
      if (room.mode === 'TEAM_BATTLE') {
        if (teamScores.A !== teamScores.B) winnerTeam = teamScores.A > teamScores.B ? 'A' : 'B';
        else winnerTeam = 'DRAW';
        winnerIds = room.participants.filter((p) => winnerTeam !== 'DRAW' && p.team === winnerTeam).map((p) => p.userId);
      } else {
        const solved = room.participants.filter((p) => p.solvedAt).sort((a, b) => a.solvedAt.getTime() - b.solvedAt.getTime());
        if (solved.length > 0) winnerIds = [solved[0].userId];
        else {
          const top = Math.max(0, ...room.participants.map((p) => p.score));
          winnerIds = room.participants.filter((p) => p.score === top && top > 0).map((p) => p.userId);
        }
      }
    }

    const p = room.problem;
    return {
      room: {
        id: room.id, code: room.code, mode: room.mode, status: room.status, maxPlayers: room.maxPlayers,
        durationSec: room.durationSec, createdAt: room.createdAt, startedAt: room.startedAt, endsAt: room.endsAt,
        hostId: room.hostId, host: room.host, teamScores, winnerTeam, winnerIds,
        timeRemainingSec: room.status === 'ONGOING' && room.endsAt ? Math.max(0, Math.floor((room.endsAt.getTime() - Date.now()) / 1000)) : null,
        isHost: userId === room.hostId,
        participants: room.participants.map((x) => ({
          id: x.id, userId: x.userId, name: x.user.name, username: x.user.username, level: x.user.level,
          avatarConfig: x.user.avatarConfig, team: x.team, score: x.score, solvedAt: x.solvedAt, joinedAt: x.joinedAt,
          isMe: x.userId === userId, isHost: x.userId === room.hostId,
        })),
        problem: {
          id: p.id, slug: p.slug, title: p.title, difficulty: p.difficulty, statement: p.statement,
          inputFormat: p.inputFormat, outputFormat: p.outputFormat, constraints: p.constraints,
          examples: p.examples, starterCode: p.starterCode, topics: p.topics, xpReward: p.xpReward,
          timeLimitMs: p.timeLimitMs, memoryLimitMb: p.memoryLimitMb, testCount: p._count.testCases,
          sampleTests: p.testCases.map((t) => ({ input: t.input, output: t.expectedOutput, explanation: t.explanation })),
        },
      },
    };
  }
}
