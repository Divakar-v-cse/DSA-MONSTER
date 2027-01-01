'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, MailWarning,
  ArrowRight, Award, Check, Coins, Crown, Edit3, Flame, Gift, Lock, Search, Shield, Sparkles, Star, Swords, Target,
  TreePine, Trophy, UserPlus, UserRound, Users, X, Zap,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Avatar } from '@/components/Avatar';
import { Icon } from '@/components/Icon';
import { ErrorState, Modal, PageLoader, Progress } from '@/components/ui';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/components/Toast';
import { del, get, patch, post } from '@/lib/api';
import type { DashboardData } from '@/lib/types';
import { cn, formatNumber, RARITY_STYLES, TIER_STYLES } from '@/lib/utils';

type Tab = 'overview' | 'customize' | 'skills' | 'friends';
const TABS: [Tab, string, any][] = [
  ['overview', 'Overview', UserRound],
  ['customize', 'Customize', Sparkles],
  ['skills', 'Skill Tree', TreePine],
  ['friends', 'Friends', Users],
];

export default function ProfilePage() {
  const { refresh: refreshAuth } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>('overview');
  const [dash, setDash] = useState<DashboardData | null>(null);
  const [store, setStore] = useState<any>(null);
  const [skills, setSkills] = useState<any[]>([]);
  const [friends, setFriends] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({ name: '', username: '', college: '', bio: '' });
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [d, s, sk, fr, sg] = await Promise.all([
        get<DashboardData>('/gamification/dashboard'),
        get<any>('/users/store'),
        get<{ skills: any[] }>('/users/skills'),
        get<{ friends: any[] }>('/social/friends'),
        get<{ suggestions: any[] }>('/social/suggestions').catch(() => ({ suggestions: [] })),
      ]);
      setDash(d);
      setStore(s);
      setSkills(sk.skills);
      setFriends(fr.friends);
      setSuggestions(sg.suggestions);
      setForm({ name: d.user.name, username: d.user.username, college: d.user.college, bio: d.user.bio || '' });
    } catch (e: any) {
      setError(e?.message || 'Could not load your profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await patch('/users/me', { name: form.name.trim(), username: form.username.trim(), college: form.college.trim(), bio: form.bio.trim() });
      toast('success', 'Profile updated', 'Your monster card has a fresh look.');
      setEditOpen(false);
      await Promise.all([load(), refreshAuth()]);
    } catch (err: any) {
      toast('error', 'Could not save profile', err?.message);
    } finally {
      setSaving(false);
    }
  };

  const storeAction = async (item: any) => {
    setBusy(item.key);
    try {
      if (item.equipped) return;
      if (item.owned) {
        await post('/users/store/equip', { itemKey: item.key });
        toast('success', 'Equipped!', `${item.name} is now on your monster.`);
      } else {
        await post('/users/store/buy', { itemKey: item.key });
        await post('/users/store/equip', { itemKey: item.key });
        toast('success', 'Unlocked & equipped!', `${item.name} is yours.`);
      }
      await Promise.all([load(), refreshAuth()]);
    } catch (err: any) {
      toast('error', 'Could not update item', err?.message);
    } finally {
      setBusy('');
    }
  };

  const unlockSkill = async (skill: any) => {
    setBusy(skill.key);
    try {
      const res = await post<{ skills: any[] }>('/users/skills/unlock', { skillKey: skill.key });
      setSkills(res.skills);
      toast('success', 'Skill unlocked!', `${skill.name} is now part of your tree.`);
      await refreshAuth();
    } catch (err: any) {
      toast('error', 'Could not unlock skill', err?.message);
    } finally {
      setBusy('');
    }
  };

  const follow = async (username: string) => {
    setBusy(`follow-${username}`);
    try {
      await post('/social/follow', { username });
      toast('success', 'Friend added', `You now follow @${username}.`);
      await load();
    } catch (err: any) {
      toast('error', 'Could not follow', err?.message);
    } finally {
      setBusy('');
    }
  };

  const unfollow = async (id: string, name: string) => {
    setBusy(`unfollow-${id}`);
    try {
      await del(`/social/follow/${id}`);
      toast('info', 'Unfollowed', `${name} was removed from your friends list.`);
      await load();
    } catch (err: any) {
      toast('error', 'Could not unfollow', err?.message);
    } finally {
      setBusy('');
    }
  };

  const runSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim().length < 2) return;
    try {
      const res = await get<{ users: any[] }>(`/social/search?q=${encodeURIComponent(search.trim())}`);
      setSearchResults(res.users);
    } catch (err: any) {
      toast('error', 'Search failed', err?.message);
    }
  };

  if (loading) return <AppShell><PageLoader label="Loading your monster profile…" /></AppShell>;
  if (error || !dash || !store) return <AppShell><ErrorState message={error || 'Profile unavailable'} onRetry={load} /></AppShell>;

  const { user, stats, achievements } = dash;
  const slots: [string, string][] = [['skin', 'Skins'], ['horns', 'Horns'], ['aura', 'Auras'], ['title', 'Titles']];
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#131B25] via-[#0D131A] to-[#090D14] p-6 shadow-card sm:p-8">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_20%,rgba(61,139,255,0.12),transparent_55%)]" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/dsa-monster-logo-512.webp" alt="" className="pointer-events-none absolute -right-8 -top-4 hidden h-[118%] max-w-none object-contain opacity-25 lg:block" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative w-fit">
                <Avatar config={user.avatarConfig} size={112} glow />
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-lime/40 bg-[#0A0F16] px-3 py-0.5 font-mono text-[11px] font-bold text-lime">LV {user.level}</span>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{user.name}</h1>
                  <span className="chip-lime">{user.avatarConfig?.title || 'Rookie'}</span>
                </div>
                <p className="mt-1 text-sm text-muted">@{user.username} · {user.college}</p>
              <p className="mt-1.5 text-xs">{(user as any).emailVerified ? <span className="inline-flex items-center gap-1 rounded-full border border-lime/40 bg-lime/10 px-2 py-0.5 text-lime"><BadgeCheck className="h-3 w-3" /> Email verified</span> : <Link href="/verify-email" className="inline-flex items-center gap-1 rounded-full border border-amber/40 bg-amber/10 px-2 py-0.5 text-amber"><MailWarning className="h-3 w-3" /> Email not verified — verify now</Link>}</p>
              <p className="mt-1.5 text-xs"><Link href="/security" className="inline-flex items-center gap-1 text-muted hover:text-lime"><Shield className="h-3 w-3" /> Sessions &amp; security — see devices, sign out everywhere</Link></p>
                <p className="mt-1 text-sm font-bold text-cyan">{user.rankInfo.name}</p>
                {user.bio && <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-muted">{user.bio}</p>}
                <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                  <span className="chip"><Flame className="h-3 w-3 text-orange-400" /> {user.streak} day streak</span>
                  <span className="chip"><Trophy className="h-3 w-3 text-amber" /> Rank #{stats.rank}</span>
                  <span className="chip"><Coins className="h-3 w-3 text-amber" /> {formatNumber(user.coins)} coins</span>
                </div>
              </div>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
              <button onClick={() => setEditOpen(true)} className="btn-ghost btn-sm"><Edit3 className="h-3.5 w-3.5" /> Edit profile</button>
              <Link href="/arena" className="btn-primary btn-sm">Enter Arena <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
          </div>
          <div className="relative mt-6 max-w-xl">
            <div className="mb-1.5 flex justify-between text-[11px] font-semibold"><span className="text-muted">Level {user.level} → {user.level + 1}</span><span className="text-lime">{formatNumber(user.xp)} XP</span></div>
            <Progress value={user.levelProgress.percent} height={8} />
            <p className="mt-1.5 text-[10.5px] text-muted">{user.levelProgress.xpToNext} XP to level {user.level + 1} · {user.levelProgress.xpIntoLevel}/{user.levelProgress.xpForNext} into this level</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="card flex gap-1.5 overflow-x-auto p-2 no-scrollbar">
          {TABS.map(([key, label, I]) => (
            <button key={key} onClick={() => setTab(key)} className={cn('inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-[12.5px] font-bold transition', tab === key ? 'bg-lime text-[#07090D]' : 'text-muted hover:bg-white/[0.04] hover:text-frost')}><I className="h-4 w-4" /> {label}</button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
              {[
                ['Problems solved', stats.problemsSolved, '#B44CFF'], ['Lessons done', stats.lessonsCompleted, '#3D8BFF'], ['Bosses defeated', stats.bossesDefeated, '#C084FC'],
                ['Achievements', `${unlockedCount}/${achievements.length}`, '#FFC24D'], ['Acceptance', `${stats.acceptanceRate}%`, '#B44CFF'], ['Weekly XP', formatNumber(stats.weeklyXp), '#3D8BFF'],
              ].map(([label, value, color]) => (
                <div key={label as string} className="card p-4"><p className="text-[10px] font-semibold uppercase tracking-wider text-muted">{label}</p><p className="mt-1.5 font-display text-2xl font-bold" style={{ color: color as string }}>{value}</p></div>
              ))}
            </div>

            <div className="card p-5 sm:p-6">
              <div className="flex items-end justify-between">
                <div><h2 className="font-display text-2xl font-bold">Achievements</h2><p className="mt-1 text-sm text-muted">{unlockedCount} of {achievements.length} badges earned. Each one grants bonus XP.</p></div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber/20 bg-amber/10 text-amber"><Award className="h-5 w-5" /></span>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {achievements.map((a) => (
                  <div key={a.id} className={cn('flex items-start gap-3.5 rounded-2xl border p-4', a.unlocked ? 'border-white/10 bg-white/[0.03]' : 'border-white/[0.05] bg-white/[0.015] opacity-55')}>
                    <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-[#07090D]', a.unlocked ? (TIER_STYLES[a.tier] || TIER_STYLES.BRONZE) : 'from-slate-700 to-slate-800 text-slate-400')}>
                      {a.unlocked ? <Icon name={a.icon} className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2"><p className="text-[13px] font-bold">{a.title}</p><span className="shrink-0 text-[10px] font-bold text-lime">+{a.xpReward} XP</span></div>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">{a.description}</p>
                      <p className="mt-1.5 text-[9.5px] font-bold uppercase tracking-wider" style={{ color: a.unlocked ? '#B44CFF' : '#66717f' }}>{a.unlocked ? `Unlocked ${a.unlockedAt ? new Date(a.unlockedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : ''}` : `${a.tier} badge`}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'customize' && (
          <div className="space-y-5">
            <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
              <div><h2 className="font-display text-xl font-bold">Monster customization</h2><p className="mt-1 text-sm text-muted">Spend coins earned from progression. Cosmetics never affect stats or XP.</p></div>
              <div className="flex items-center gap-2"><span className="chip-amber"><Coins className="h-3.5 w-3.5" /> {formatNumber(user.coins)} coins</span><span className="chip-cyan">Level {user.level}</span></div>
            </div>
            {slots.map(([slot, label]) => (
              <div key={slot}>
                <h3 className="mb-3 font-display text-lg font-bold">{label}</h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                  {store.items.filter((i: any) => i.slot === slot).map((item: any) => (
                    <div key={item.key} className={cn('card flex flex-col p-4', item.equipped && 'border-lime/35 bg-lime/[0.05]')}>
                      <div className="flex items-start justify-between">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]" style={{ color: slot === 'title' ? '#EDF5F7' : (item.colors?.body || item.colors?.color || '#B44CFF') }}><Icon name={item.icon} className="h-5 w-5" /></span>
                        <span className={cn('rounded-full border px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-wider', RARITY_STYLES[item.rarity] || '')}>{item.rarity}</span>
                      </div>
                      <p className="mt-3 font-display text-[15px] font-bold" style={slot === 'title' ? { color: item.colors?.text || '#EDF5F7' } : undefined}>{item.name}</p>
                      <p className="mt-1 flex-1 text-[11.5px] leading-relaxed text-muted">{item.description}</p>
                      {slot !== 'title' && <div className="mt-3 flex gap-1.5">{Object.values(item.colors || {}).filter((c) => typeof c === 'string' && (c as string).startsWith('#')).map((c: any) => <span key={c} className="h-4 w-4 rounded-full border border-white/20" style={{ background: c }} />)}</div>}
                      <div className="mt-3 flex items-center justify-between">
                        {item.price === 0 ? <span className="text-[11px] font-semibold text-muted">Free</span> : <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-amber"><Coins className="h-3.5 w-3.5" /> {item.price}</span>}
                        <button onClick={() => storeAction(item)} disabled={item.equipped || busy === item.key || (!item.owned && !item.canBuy)} className={cn('btn-sm', item.equipped ? 'btn-ghost !border-lime/30 !text-lime' : 'btn-primary')}>
                          {busy === item.key ? '…' : item.equipped ? 'Equipped' : item.owned ? 'Equip' : item.levelLocked ? `Lv ${item.requiredLevel}` : item.canBuy ? 'Buy' : 'Need coins'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'skills' && (
          <div className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div><h2 className="font-display text-2xl font-bold">Monster skill tree</h2><p className="mt-1 text-sm text-muted">Unlock skills by reaching the required level and unlocking the parent skill first. {skills.filter((s) => s.unlocked).length}/{skills.length} unlocked.</p></div>
              <span className="chip-purple"><TreePine className="h-3.5 w-3.5" /> Level {skills[0]?.requiredLevel ? user.level : user.level}</span>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {skills.map((s) => (
                <div key={s.key} className={cn('rounded-2xl border p-4', s.unlocked ? 'border-lime/20 bg-lime/[0.04]' : s.canUnlock ? 'border-cyan/25 bg-cyan/[0.035]' : 'border-white/[0.06] bg-white/[0.02] opacity-70')}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl border', s.unlocked ? 'border-lime/25 bg-lime/10 text-lime' : 'border-white/10 bg-white/[0.04] text-muted')}>{s.unlocked ? <Check className="h-4 w-4" /> : <Lock className="h-3.5 w-3.5" />}</span>
                      <div><p className="text-[13px] font-bold leading-tight">{s.name}</p><p className="mt-0.5 text-[9.5px] font-bold uppercase tracking-wider text-muted">Tier {s.tier} · Level {s.requiredLevel}+</p></div>
                    </div>
                    {s.world && <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: s.world.accent }} title={s.world.title} />}
                  </div>
                  <p className="mt-3 text-[12px] leading-relaxed text-muted">{s.description}</p>
                  <div className="mt-3">
                    {s.unlocked ? <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-lime"><Check className="h-3.5 w-3.5" /> Unlocked</span> : s.canUnlock ? <button onClick={() => unlockSkill(s)} disabled={busy === s.key} className="btn-cyan btn-sm w-full">{busy === s.key ? 'Unlocking…' : `Unlock ${s.name}`}</button> : <span className="text-[11px] text-muted">{s.lockedReason || 'Locked'}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'friends' && (
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="card p-5 sm:p-6">
              <div className="flex items-center justify-between"><h2 className="font-display text-xl font-bold">Your friends</h2><span className="chip"><Users className="h-3 w-3" /> {friends.length}</span></div>
              <form onSubmit={runSearch} className="mt-4 flex gap-2">
                <div className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search monsters by name, username or college" className="input !py-2.5 !pl-9 !text-xs" /></div>
                <button type="submit" className="btn-ghost btn-sm">Search</button>
              </form>
              {searchResults.length > 0 && (
                <div className="mt-3 space-y-2">
                  {searchResults.map((u: any) => (
                    <div key={u.id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5"><Avatar config={u.avatarConfig} size={34} ring={false} /><div className="min-w-0 flex-1"><p className="truncate text-[12.5px] font-bold">{u.name}</p><p className="truncate text-[10px] text-muted">@{u.username} · {u.college}</p></div>{u.isFollowing ? <span className="chip-lime !text-[9px]">Following</span> : <button onClick={() => follow(u.username)} disabled={busy === `follow-${u.username}`} className="btn-primary btn-sm !py-1.5"><UserPlus className="h-3 w-3" /> Add</button>}</div>
                  ))}
                </div>
              )}
              <div className="mt-4 space-y-2.5">
                {friends.length === 0 ? <p className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-muted">No friends yet. Search above or add from suggestions.</p> : friends.map((f) => (
                  <div key={f.id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <Avatar config={f.avatarConfig} size={38} />
                    <div className="min-w-0 flex-1"><p className="truncate text-[12.5px] font-bold">{f.name} {f.mutual && <span className="text-[9px] font-semibold text-cyan">· mutual</span>}</p><p className="truncate text-[10.5px] text-muted">{f.college} · Lv {f.level} · {formatNumber(f.xp)} XP</p></div>
                    <button onClick={() => unfollow(f.id, f.name)} disabled={busy === `unfollow-${f.id}`} className="rounded-lg border border-white/10 p-1.5 text-muted transition hover:border-danger/30 hover:text-[#ff8da1]" aria-label={`Unfollow ${f.name}`}><X className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-5 sm:p-6">
              <h2 className="font-display text-xl font-bold">Suggested monsters</h2>
              <p className="mt-1 text-sm text-muted">Top learners you are not following yet.</p>
              <div className="mt-4 space-y-2.5">
                {suggestions.length === 0 ? <p className="text-xs text-muted">You already follow everyone at the top. Search for more monsters.</p> : suggestions.map((u) => (
                  <div key={u.id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <Avatar config={u.avatarConfig} size={38} />
                    <div className="min-w-0 flex-1"><p className="truncate text-[12.5px] font-bold">{u.name}</p><p className="truncate text-[10.5px] text-muted">@{u.username} · Lv {u.level} · {formatNumber(u.xp)} XP</p></div>
                    <button onClick={() => follow(u.username)} disabled={busy === `follow-${u.username}`} className="btn-ghost btn-sm !py-1.5"><UserPlus className="h-3 w-3" /> Follow</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Edit profile modal */}
        <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit monster profile">
          <form onSubmit={saveProfile} className="space-y-4">
            <div><label className="label">Display name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" required minLength={2} maxLength={60} /></div>
            <div><label className="label">Username</label><input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="input" required pattern="[a-zA-Z0-9_]{3,20}" title="3–20 letters, numbers or underscore" /></div>
            <div><label className="label">College / organisation</label><input value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} className="input" maxLength={120} /></div>
            <div><label className="label">Bio</label><textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3} className="input resize-none" maxLength={280} placeholder="What are you learning right now?" /></div>
            <div className="flex justify-end gap-2"><button type="button" onClick={() => setEditOpen(false)} className="btn-ghost btn-sm">Cancel</button><button type="submit" disabled={saving} className="btn-primary btn-sm">{saving ? 'Saving…' : 'Save changes'}</button></div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
