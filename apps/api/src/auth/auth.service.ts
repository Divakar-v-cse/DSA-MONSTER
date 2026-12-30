import { ConflictException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import bcrypt from 'bcryptjs';
import { levelProgress, levelFromXp, rankFromLevel } from '../common/xp';
import { RegisterDto, LoginDto } from './auth.dto';

export const publicUser = (user: any) => {
  const { passwordHash, ...safe } = user;
  const lp = levelProgress(safe.xp ?? 0);
  return {
    ...safe,
    level: safe.level ?? lp.level,
    rankInfo: rankFromLevel(safe.level ?? lp.level),
    levelProgress: lp,
  };
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  private async sign(user: { id: string; email: string; role: string; username: string }) {
    return this.jwt.signAsync({ sub: user.id, email: user.email, role: user.role, username: user.username });
  }

  async register(dto: RegisterDto) {
    const portal = await this.prisma.setting.findUnique({ where: { key: 'portal' } });
    if (portal && (portal.value as any)?.registrationOpen === false) {
      throw new ForbiddenException({ code: 'REGISTRATION_CLOSED', message: 'New registrations are currently closed by the administrator.' });
    }
    const email = dto.email.trim().toLowerCase();
    const username = dto.username.trim().toLowerCase();
    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
      select: { email: true, username: true },
    });
    if (existing) {
      throw new ConflictException(existing.email === email ? 'An account with this email already exists' : 'That username is already taken');
    }
    const passwordHash = await bcrypt.hash(dto.password, 11);
    const user = await this.prisma.user.create({
      data: {
        email,
        username,
        name: dto.name.trim(),
        passwordHash,
        college: dto.college?.trim() || 'Independent',
        avatarConfig: { skin: 'lime', horns: 'crystal', aura: 'spark', title: 'Rookie' },
      },
    });
    const accessToken = await this.sign(user);
    return { accessToken, user: publicUser(user) };
  }

  async login(dto: LoginDto) {
    const id = dto.identifier.trim().toLowerCase();
    const user = await this.prisma.user.findFirst({ where: { OR: [{ email: id }, { username: id }] } });
    if (!user) throw new UnauthorizedException('Incorrect email/username or password');
    if (user.suspended) throw new ForbiddenException({ code: 'ACCOUNT_SUSPENDED', message: 'This account has been suspended by the administrator.' });
    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Incorrect email/username or password');
    const accessToken = await this.sign(user);
    return { accessToken, user: publicUser(user) };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('Account not found');
    const [solvedGroups, lessonsCompleted, bossesDefeated] = await Promise.all([
      this.prisma.submission.findMany({ where: { userId, status: 'ACCEPTED' }, distinct: ['problemId'], select: { problemId: true } }),
      this.prisma.progress.count({ where: { userId, status: 'COMPLETED' } }),
      this.prisma.bossCompletion.count({ where: { userId } }),
    ]);
    return {
      user: publicUser(user),
      stats: { problemsSolved: solvedGroups.length, lessonsCompleted, bossesDefeated },
    };
  }
}
