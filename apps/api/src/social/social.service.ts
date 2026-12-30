import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { rankFromLevel } from '../common/xp';

const USER_CARD = { id: true, name: true, username: true, college: true, xp: true, level: true, streak: true, avatarConfig: true, lastActiveDate: true };

@Injectable()
export class SocialService {
  constructor(private readonly prisma: PrismaService) {}

  private card(u: any) {
    return {
      id: u.id, name: u.name, username: u.username, college: u.college, xp: u.xp, level: u.level,
      rankName: rankFromLevel(u.level).name, streak: u.streak, avatarConfig: u.avatarConfig,
      lastActiveDate: u.lastActiveDate,
    };
  }

  async friends(userId: string) {
    const [following, followers] = await Promise.all([
      this.prisma.friendship.findMany({ where: { followerId: userId }, include: { following: { select: USER_CARD } }, orderBy: { createdAt: 'desc' } }),
      this.prisma.friendship.findMany({ where: { followingId: userId }, select: { followerId: true } }),
    ]);
    const followerSet = new Set(followers.map((f) => f.followerId));
    return {
      friends: following.map((f) => ({ ...this.card(f.following), mutual: followerSet.has(f.followingId), since: f.createdAt })),
      followingCount: following.length,
      followersCount: followers.length,
    };
  }

  async suggestions(userId: string) {
    const following = await this.prisma.friendship.findMany({ where: { followerId: userId }, select: { followingId: true } });
    const ids = [userId, ...following.map((f) => f.followingId)];
    const users = await this.prisma.user.findMany({
      where: { role: 'STUDENT', id: { notIn: ids } },
      orderBy: { xp: 'desc' },
      take: 6,
      select: USER_CARD,
    });
    return { suggestions: users.map((u) => this.card(u)) };
  }

  async search(userId: string, q: string) {
    const term = (q || '').trim();
    if (term.length < 2) return { users: [] };
    const [users, following] = await Promise.all([
      this.prisma.user.findMany({
        where: {
          role: 'STUDENT',
          id: { not: userId },
          OR: [{ username: { contains: term, mode: 'insensitive' } }, { name: { contains: term, mode: 'insensitive' } }, { college: { contains: term, mode: 'insensitive' } }],
        },
        take: 12,
        orderBy: { xp: 'desc' },
        select: USER_CARD,
      }),
      this.prisma.friendship.findMany({ where: { followerId: userId }, select: { followingId: true } }),
    ]);
    const set = new Set(following.map((f) => f.followingId));
    return { users: users.map((u) => ({ ...this.card(u), isFollowing: set.has(u.id) })) };
  }

  async follow(userId: string, username: string) {
    const target = await this.prisma.user.findUnique({ where: { username: username.trim().toLowerCase() }, select: { id: true, name: true } });
    if (!target) throw new NotFoundException('No monster found with that username');
    if (target.id === userId) throw new BadRequestException('You cannot follow yourself');
    await this.prisma.friendship.upsert({
      where: { followerId_followingId: { followerId: userId, followingId: target.id } },
      create: { followerId: userId, followingId: target.id },
      update: {},
    });
    return { ok: true, following: this.card(await this.prisma.user.findUnique({ where: { id: target.id }, select: USER_CARD })) };
  }

  async unfollow(userId: string, targetId: string) {
    await this.prisma.friendship.deleteMany({ where: { followerId: userId, followingId: targetId } });
    return { ok: true };
  }
}
