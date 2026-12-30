export function xpForLevel(level: number): number {
  const n = Math.max(0, level - 1);
  return 100 * n + (75 * n * (n - 1)) / 2;
}

export function levelFromXp(xp: number): number {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level += 1;
  return level;
}

export function rankFromLevel(level: number): { name: string; nameKn: string; tier: string } {
  if (level >= 15) return { name: 'Mythic Monster', nameKn: 'ಮಿಥಿಕ್ ಮಾನ್ಸ್ಟರ್', tier: 'mythic' };
  if (level >= 11) return { name: 'Monster Ascendant', nameKn: 'ಮಾನ್ಸ್ಟರ್ ಅಸೆಂಡೆಂಟ್', tier: 'ascendant' };
  if (level >= 8) return { name: 'Complexity Slayer', nameKn: 'ಕಾಂಪ್ಲೆಕ್ಸಿಟಿ ಸ್ಲೇಯರ್', tier: 'slayer' };
  if (level >= 5) return { name: 'Algorithm Hunter', nameKn: 'ಅಲ್ಗಾರಿದಮ್ ಹಂಟರ್', tier: 'hunter' };
  if (level >= 3) return { name: 'Code Scout', nameKn: 'ಕೋಡ್ ಸ್ಕೌಟ್', tier: 'scout' };
  return { name: 'Rune Hatchling', nameKn: 'ರೂನ್ ಹ್ಯಾಚ್‌ಲಿಂಗ್', tier: 'hatchling' };
}

export function levelProgress(xp: number) {
  const level = levelFromXp(xp);
  const current = xpForLevel(level);
  const next = xpForLevel(level + 1);
  const into = xp - current;
  const span = next - current;
  return {
    level,
    xpIntoLevel: into,
    xpForNext: span,
    xpToNext: Math.max(0, next - xp),
    percent: Math.min(100, Math.round((into / span) * 100)),
    rank: rankFromLevel(level),
  };
}

export function dateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function weekKey(date = new Date()): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function daysBetween(a: Date, b: Date): number {
  const da = Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate());
  const db = Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate());
  return Math.round((db - da) / 86400000);
}
