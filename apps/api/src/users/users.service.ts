import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { publicUser } from '../auth/auth.service';

const shortValue = (item: any) => (item.slot === 'title' ? (item.colors?.text || item.name) : item.key.split('-').slice(1).join('-'));

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async updateProfile(userId: string, dto: { name?: string; username?: string; college?: string; bio?: string }) {
    const data: any = {};
    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.college !== undefined) data.college = dto.college.trim() || 'Independent';
    if (dto.bio !== undefined) data.bio = dto.bio.trim();
    if (dto.username !== undefined) {
      const username = dto.username.trim().toLowerCase();
      const existing = await this.prisma.user.findUnique({ where: { username }, select: { id: true } });
      if (existing && existing.id !== userId) throw new ConflictException('That username is already taken');
      data.username = username;
    }
    if (Object.keys(data).length === 0) throw new BadRequestException('Nothing to update');
    const user = await this.prisma.user.update({ where: { id: userId }, data });
    return { user: publicUser(user) };
  }

  private async ownedKeys(userId: string) {
    const [inventory, items] = await Promise.all([
      this.prisma.userInventory.findMany({ where: { userId }, select: { itemId: true } }),
      this.prisma.storeItem.findMany(),
    ]);
    const ownedIds = new Set(inventory.map((i) => i.itemId));
    return { items, ownedIds };
  }

  async store(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { coins: true, level: true, avatarConfig: true } });
    if (!user) throw new NotFoundException('User not found');
    const { items, ownedIds } = await this.ownedKeys(userId);
    const config: any = user.avatarConfig || {};
    const mapped = items
      .map((item) => {
        const short = shortValue(item);
        const free = item.price === 0;
        const owned = free || ownedIds.has(item.id);
        const equipped = config[item.slot] === short;
        return {
          id: item.id, key: item.key, name: item.name, description: item.description, slot: item.slot, price: item.price,
          rarity: item.rarity, colors: item.colors, icon: item.icon, requiredLevel: item.requiredLevel,
          owned, equipped, canBuy: !owned && user.coins >= item.price && user.level >= item.requiredLevel,
          levelLocked: user.level < item.requiredLevel,
        };
      })
      .sort((a, b) => a.slot.localeCompare(b.slot) || a.price - b.price);
    return { items: mapped, coins: user.coins, level: user.level, avatarConfig: config };
  }

  async buy(userId: string, itemKey: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    const item = await this.prisma.storeItem.findUnique({ where: { key: itemKey } });
    if (!item) throw new NotFoundException('Item not found');
    if (item.price === 0) throw new BadRequestException('This item is free — just equip it');
    const existing = await this.prisma.userInventory.findUnique({ where: { userId_itemId: { userId, itemId: item.id } } });
    if (existing) throw new BadRequestException('You already own this item');
    if (user.level < item.requiredLevel) throw new BadRequestException(`Reach level ${item.requiredLevel} to unlock this item`);
    if (user.coins < item.price) throw new BadRequestException(`Not enough coins. You need ${item.price - user.coins} more.`);
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: userId }, data: { coins: { decrement: item.price } } }),
      this.prisma.userInventory.create({ data: { userId, itemId: item.id } }),
    ]);
    return { ok: true, item: { key: item.key, name: item.name, slot: item.slot }, coins: user.coins - item.price };
  }

  async equip(userId: string, itemKey: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { avatarConfig: true } });
    if (!user) throw new NotFoundException('User not found');
    const item = await this.prisma.storeItem.findUnique({ where: { key: itemKey } });
    if (!item) throw new NotFoundException('Item not found');
    if (item.price > 0) {
      const owns = await this.prisma.userInventory.findUnique({ where: { userId_itemId: { userId, itemId: item.id } } });
      if (!owns) throw new BadRequestException('Buy this item before equipping it');
    }
    const config: any = { ...((user.avatarConfig as any) || {}) };
    config[item.slot] = shortValue(item);
    const updated = await this.prisma.user.update({ where: { id: userId }, data: { avatarConfig: config } });
    return { ok: true, avatarConfig: updated.avatarConfig };
  }

  async skills(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { level: true } });
    if (!user) throw new NotFoundException('User not found');
    const [skills, mine, worlds] = await Promise.all([
      this.prisma.skill.findMany({ orderBy: [{ tier: 'asc' }, { id: 'asc' }] }),
      this.prisma.userSkill.findMany({ where: { userId }, select: { skillId: true, unlockedAt: true } }),
      this.prisma.world.findMany({ select: { id: true, title: true, accent: true, slug: true } }),
    ]);
    const unlockedMap = new Map(mine.map((m) => [m.skillId, m.unlockedAt]));
    const unlockedKeys = new Set(skills.filter((s) => unlockedMap.has(s.id)).map((s) => s.key));
    const worldMap = new Map(worlds.map((w) => [w.id, w]));
    return {
      level: user.level,
      skills: skills.map((s) => {
        const unlocked = unlockedKeys.has(s.key);
        const parentUnlocked = !s.parentKey || unlockedKeys.has(s.parentKey);
        const levelOk = user.level >= s.requiredLevel;
        let lockedReason: string | null = null;
        if (!unlocked) {
          if (!levelOk) lockedReason = `Reach level ${s.requiredLevel}`;
          else if (!parentUnlocked) lockedReason = `Unlock ${s.parentKey} first`;
        }
        return {
          id: s.id, key: s.key, name: s.name, description: s.description, tier: s.tier, parentKey: s.parentKey,
          requiredLevel: s.requiredLevel, world: s.worldId ? worldMap.get(s.worldId) || null : null,
          unlocked, unlockedAt: unlockedMap.get(s.id) ?? null, canUnlock: !unlocked && levelOk && parentUnlocked, lockedReason,
        };
      }),
    };
  }

  async unlockSkill(userId: string, skillKey: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { level: true } });
    if (!user) throw new NotFoundException('User not found');
    const skill = await this.prisma.skill.findUnique({ where: { key: skillKey } });
    if (!skill) throw new NotFoundException('Skill not found');
    const existing = await this.prisma.userSkill.findUnique({ where: { userId_skillId: { userId, skillId: skill.id } } });
    if (existing) throw new BadRequestException('Skill already unlocked');
    if (user.level < skill.requiredLevel) throw new BadRequestException(`Reach level ${skill.requiredLevel} to unlock ${skill.name}`);
    if (skill.parentKey) {
      const parent = await this.prisma.skill.findUnique({ where: { key: skill.parentKey }, select: { id: true } });
      if (parent) {
        const hasParent = await this.prisma.userSkill.findUnique({ where: { userId_skillId: { userId, skillId: parent.id } } });
        if (!hasParent) throw new BadRequestException(`Unlock ${skill.parentKey} first`);
      }
    }
    await this.prisma.userSkill.create({ data: { userId, skillId: skill.id } });
    return this.skills(userId);
  }
}
