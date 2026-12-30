'use client';

import { useEffect, useState } from 'react';
import {
  Activity, BarChart3, BookOpen, Check, ChevronLeft, ChevronRight, Code2, Edit3, GraduationCap, Layers, Plus, Save,
  Search, Settings, ShieldCheck, Skull, Sparkles, Trash2, TrendingUp, Users, X, Zap,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { MasteryAdmin } from '@/components/admin/MasteryAdmin';
import { Modal, ErrorState, PageLoader, Skeleton } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { del, get, patch, post } from '@/lib/api';
import { cn, DIFFICULTY_STYLES, formatNumber, STATUS_LABEL, STATUS_STYLES, timeAgo } from '@/lib/utils';

type Tab = 'overview' | 'students' | 'content' | 'problems' | 'bosses' | 'mastery' | 'settings';
const TABS: [Tab, string, any][] = [
  ['overview', 'Overview', BarChart3], ['students', 'Students', Users], ['content', 'Worlds & Lessons', BookOpen],
  ['problems', 'Problems', Code2], ['bosses', 'Boss Battles', Skull], ['mastery', 'Python Mastery', GraduationCap], ['settings', 'XP, AI & Platform', Settings],
];

const EMPTY_PROBLEM = { slug: '', title: '', titleKn: '', difficulty: 'EASY', worldId: '', xpReward: 50, order: 1, timeLimitMs: 2000, memoryLimitMb: 128, isBoss: false, isDaily: false, published: true, statement: '', inputFormat: '', outputFormat: '', constraints: '', topics: '', hints: '', editorial: '', tests: [{ input: '', expectedOutput: '', isSample: true, explanation: '' }] as any[] };

export default function AdminPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [overview, setOverview] = useState<any>(null);
  const [students, setStudents] = useState<any>({ students: [], total: 0, page: 1, pages: 1 });
  const [studentQ, setStudentQ] = useState('');
  const [studentPage, setStudentPage] = useState(1);
  const [worlds, setWorlds] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [problems, setProblems] = useState<any[]>([]);
  const [problemWorlds, setProblemWorlds] = useState<any[]>([]);
  const [problemQ, setProblemQ] = useState('');
  const [bosses, setBosses] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [editing, setEditing] = useState<{ type: string; data: any } | null>(null);
  const [saving, setSaving] = useState(false);
  const [draftTopic, setDraftTopic] = useState('');
  const [draftLang, setDraftLang] = useState<'en' | 'kn'>('en');
  const [draft, setDraft] = useState<any>(null);
  const [draftBusy, setDraftBusy] = useState(false);

  const loadTab = async (t: Tab) => {
    setLoading(true);
    setError('');
    try {
      if (t === 'overview') setOverview(await get('/admin/overview'));
      if (t === 'students') setStudents(await get(`/admin/students?q=${encodeURIComponent(studentQ)}&page=${studentPage}`));
      if (t === 'content') {
        const [w, l] = await Promise.all([get('/admin/worlds'), get('/admin/lessons')]);
        setWorlds(w.worlds); setLessons(l.lessons);
      }
      if (t === 'problems') { const p = await get('/admin/problems'); setProblems(p.problems); setProblemWorlds(p.worlds); }
      if (t === 'bosses') setBosses((await get('/admin/bosses')).bosses);
      if (t === 'settings') setSettings(await get('/admin/settings'));
    } catch (e: any) {
      setError(e?.message || 'Could not load admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadTab(tab); }, [tab]);
  useEffect(() => { if (tab === 'students') { const t = setTimeout(() => { setStudentPage(1); void loadTab('students'); }, 300); return () => clearTimeout(t); } }, [studentQ]);

  const changeTab = (t: Tab) => { setTab(t); setEditing(null); };
  const goStudentPage = (p: number) => { setStudentPage(p); setLoading(true); get(`/admin/students?q=${encodeURIComponent(studentQ)}&page=${p}`).then(setStudents).catch((e) => setError(e?.message)).finally(() => setLoading(false)); };

  const saveStudent = async () => {
    if (!editing) return;
    setSaving(true);
    try { await patch(`/admin/students/${editing.data.id}`, editing.data); toast('success', 'Student updated', 'Changes saved.'); setEditing(null); await loadTab('students'); }
    catch (e: any) { toast('error', 'Could not save student', e?.message); } finally { setSaving(false); }
  };
  const saveWorld = async () => {
    if (!editing) return;
    setSaving(true);
    try { await patch(`/admin/worlds/${editing.data.id}`, editing.data); toast('success', 'World updated', 'Learners will see the change immediately.'); setEditing(null); await loadTab('content'); }
    catch (e: any) { toast('error', 'Could not save world', e?.message); } finally { setSaving(false); }
  };
  const openLesson = async (id: string) => {
    try { const res = await get(`/admin/lessons/${id}`); const l = res.lesson; setEditing({ type: 'lesson', data: { id: l.id, title: l.title, titleKn: l.titleKn, summary: l.summary, summaryKn: l.summaryKn, xpReward: l.xpReward, minutes: l.minutes, published: l.published, hookEn: l.content?.en?.hook || '', hookKn: l.content?.kn?.hook || '' } }); }
    catch (e: any) { toast('error', 'Could not open lesson', e?.message); }
  };
  const saveLesson = async () => {
    if (!editing) return;
    setSaving(true);
    try { await patch(`/admin/lessons/${editing.data.id}`, editing.data); toast('success', 'Lesson updated', 'Bilingual content saved.'); setEditing(null); await loadTab('content'); }
    catch (e: any) { toast('error', 'Could not save lesson', e?.message); } finally { setSaving(false); }
  };
  const openProblem = (p: any) => {
    setEditing({ type: 'problem', data: p ? { ...p, topics: (p.topics || []).join(', '), hints: (p.hints || []).join('\n'), tests: (p.testCases || []).map((t: any) => ({ input: t.input, expectedOutput: t.expectedOutput, isSample: t.isSample, explanation: t.explanation || '' })) } : { ...EMPTY_PROBLEM, worldId: problemWorlds[0]?.id || '', tests: [{ input: '', expectedOutput: '', isSample: true, explanation: '' }] } });
  };
  const saveProblem = async () => {
    if (!editing) return;
    const d = editing.data;
    if (!d.title || !d.slug || !d.worldId || !d.statement || !d.inputFormat || !d.outputFormat || !d.constraints) { toast('warning', 'Missing fields', 'Fill in slug, title, world, statement, input/output format and constraints.'); return; }
    if (!d.tests?.length) { toast('warning', 'Add a test case', 'Every problem needs at least one test case.'); return; }
    setSaving(true);
    try {
      const payload = { ...d, topics: String(d.topics || '').split(',').map((s: string) => s.trim()).filter(Boolean), hints: String(d.hints || '').split('\n').map((s: string) => s.trim()).filter(Boolean) };
      if (d.id) await patch(`/admin/problems/${d.id}`, payload); else await post('/admin/problems', payload);
      toast('success', d.id ? 'Problem updated' : 'Problem created', 'Tests and content saved.'); setEditing(null); await loadTab('problems');
    } catch (e: any) { toast('error', 'Could not save problem', e?.message); } finally { setSaving(false); }
  };
  const removeProblem = async (p: any) => {
    if (!confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    try { await del(`/admin/problems/${p.id}`); toast('success', 'Problem deleted', 'It was removed from the Arena.'); await loadTab('problems'); }
    catch (e: any) { toast('error', 'Could not delete', e?.message); }
  };
  const saveBoss = async () => {
    if (!editing) return;
    setSaving(true);
    try { await patch(`/admin/bosses/${editing.data.id}`, editing.data); toast('success', 'Boss updated', 'The guardian has been reconfigured.'); setEditing(null); await loadTab('bosses'); }
    catch (e: any) { toast('error', 'Could not save boss', e?.message); } finally { setSaving(false); }
  };
  const saveSettings = async () => {
    setSaving(true);
    try {
      const payload = { xp: { ...settings.xp }, ai: { ...settings.ai }, platform: { ...settings.platform } };
      setSettings(await patch('/admin/settings', payload)); toast('success', 'Settings saved', 'XP rules, AI config and platform settings updated.');
    } catch (e: any) { toast('error', 'Could not save settings', e?.message); } finally { setSaving(false); }
  };
  const makeDraft = async () => {
    if (draftTopic.trim().length < 3) { toast('warning', 'Enter a topic', 'At least 3 characters.'); return; }
    setDraftBusy(true); setDraft(null);
    try { setDraft(await post('/mentor/lesson-draft', { topic: draftTopic.trim(), language: draftLang })); }
    catch (e: any) { toast('error', 'Draft failed', e?.message); } finally { setDraftBusy(false); }
  };

  const filteredProblems = problems.filter((p) => !problemQ || `${p.title} ${p.slug} ${p.world?.title || ''}`.toLowerCase().includes(problemQ.toLowerCase()));

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-cyan"><ShieldCheck className="h-3.5 w-3.5" /> Admin Control</div>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">DSA MONSTER <span className="text-grad-lime">HQ</span></h1>
          <p className="mt-2 text-sm text-muted">Manage students, bilingual content, problems and test cases, XP rules, bosses and AI configuration.</p>
        </div>

        <div className="card flex gap-1.5 overflow-x-auto p-2 no-scrollbar">
          {TABS.map(([key, label, I]) => (
            <button key={key} onClick={() => changeTab(key)} className={cn('inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-[12.5px] font-bold transition', tab === key ? 'bg-lime text-[#07090D]' : 'text-muted hover:bg-white/[0.04] hover:text-frost')}><I className="h-4 w-4" /> {label}</button>
          ))}
        </div>

        {error && <ErrorState message={error} onRetry={() => loadTab(tab)} />}
        {loading && !error && <div className="grid gap-4"><Skeleton className="h-32 w-full !rounded-2xl" /><Skeleton className="h-72 w-full !rounded-2xl" /></div>}

        {!loading && !error && tab === 'overview' && overview && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
              {[
                ['Students', overview.kpis.students, Users, '#B6FF3B'], ['Active today', overview.kpis.activeToday, Activity, '#39E6D2'], ['Problems', overview.kpis.problems, Code2, '#A78BFA'],
                ['Submissions', overview.kpis.submissions, TrendingUp, '#FFB84D'], ['Acceptance', `${overview.kpis.acceptanceRate}%`, Check, '#B6FF3B'], ['Total XP', formatNumber(overview.kpis.totalXpAwarded), Zap, '#39E6D2'],
              ].map(([label, value, I, color]: any) => (
                <div key={label} className="card p-4"><div className="flex items-center justify-between"><p className="text-[10px] font-semibold uppercase tracking-wider text-muted">{label}</p><I className="h-4 w-4" style={{ color }} /></div><p className="mt-2 font-display text-3xl font-bold" style={{ color }}>{value}</p></div>
              ))}
            </div>
            <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
              <div className="card p-5">
                <h2 className="font-display text-lg font-bold">Submissions · last 14 days</h2>
                <div className="mt-5 flex h-[180px] items-end gap-1.5">
                  {overview.charts.days.map((d: any) => {
                    const max = Math.max(1, ...overview.charts.days.map((x: any) => x.submissions));
                    return <div key={d.date} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5"><div className="relative flex w-full flex-col justify-end" style={{ height: '100%' }}><div className="w-full rounded-t-md bg-lime/25" style={{ height: `${(d.accepted / max) * 100}%` }} /><div className="w-full rounded-b-md bg-lime/70 transition group-hover:bg-lime" style={{ height: `${((d.submissions - d.accepted) / max) * 100}%` }} /></div><span className="text-[8px] text-muted/60">{d.label.split(' ')[1]}</span></div>;
                  })}
                </div>
                <div className="mt-3 flex gap-4 text-[10.5px] text-muted"><span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-lime" /> Accepted</span><span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-lime/25" /> Not accepted</span><span className="ml-auto">{overview.kpis.lessons} lessons · {overview.kpis.testCases} test cases · {overview.kpis.bossesDefeated} boss wins</span></div>
              </div>
              <div className="card p-5">
                <h2 className="font-display text-lg font-bold">Popular problems</h2>
                <div className="mt-4 space-y-3">
                  {overview.charts.popularProblems.map((p: any) => (
                    <div key={p.slug} className="flex items-center gap-2.5"><div className="min-w-0 flex-1"><p className="truncate text-[12px] font-bold">{p.title}</p><p className="text-[10px] text-muted">{p.submissions} submissions · {p.acceptanceRate}% accepted</p></div><span className={cn('rounded-full border px-2 py-0.5 text-[8.5px] font-bold', DIFFICULTY_STYLES[p.difficulty])}>{p.difficulty[0]}</span></div>
                  ))}
                </div>
              </div>
            </div>
            <div className="grid gap-5 xl:grid-cols-2">
              <div className="card p-5">
                <h2 className="font-display text-lg font-bold">Recent submissions</h2>
                <div className="mt-3 space-y-2.5">
                  {overview.recent.submissions.map((s: any) => (
                    <div key={s.id} className="flex items-center gap-3 text-[12px]"><span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-bold', STATUS_STYLES[s.status])}>{STATUS_LABEL[s.status] || s.status}</span><div className="min-w-0 flex-1"><p className="truncate font-semibold">{s.user.name} · {s.problem.title}</p><p className="text-[10px] text-muted">{s.language} · {timeAgo(s.createdAt)}</p></div></div>
                  ))}
                </div>
              </div>
              <div className="card p-5">
                <h2 className="font-display text-lg font-bold">Recent signups</h2>
                <div className="mt-3 space-y-2.5">
                  {overview.recent.users.map((u: any) => (
                    <div key={u.id} className="flex items-center gap-3 text-[12px]"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.05] text-[10px] font-bold text-cyan">{u.name.slice(0, 2).toUpperCase()}</span><div className="min-w-0 flex-1"><p className="truncate font-semibold">{u.name} <span className="font-normal text-muted">@{u.username}</span></p><p className="truncate text-[10px] text-muted">{u.college} · Level {u.level}</p></div><span className="text-[10px] text-muted">{timeAgo(u.createdAt)}</span></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {!loading && !error && tab === 'students' && (
          <div className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] p-4">
              <div className="relative w-full max-w-sm"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input value={studentQ} onChange={(e) => setStudentQ(e.target.value)} placeholder="Search name, email, username, college…" className="input !py-2.5 !pl-9 !text-xs" /></div>
              <span className="text-xs text-muted">{students.total} accounts</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-[12px]">
                <thead className="border-b border-white/[0.07] bg-white/[0.02] text-[9.5px] font-bold uppercase tracking-wider text-muted"><tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">College</th><th className="px-4 py-3">Role</th><th className="px-4 py-3 text-right">Level / XP</th><th className="px-4 py-3 text-right">Solved</th><th className="px-4 py-3 text-right">Coins</th><th className="px-4 py-3 text-right">Streak</th><th className="px-4 py-3" /></tr></thead>
                <tbody>
                  {students.students.map((s: any) => (
                    <tr key={s.id} className="border-b border-white/[0.05] last:border-0 hover:bg-white/[0.02]">
                      <td className="px-4 py-3"><p className="font-bold">{s.name}</p><p className="text-[10px] text-muted">@{s.username} · {s.email}</p></td>
                      <td className="max-w-[180px] truncate px-4 py-3 text-muted">{s.college}</td>
                      <td className="px-4 py-3"><span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-bold', s.role === 'ADMIN' ? 'border-purple/30 bg-purple/10 text-purple' : 'border-white/10 text-muted')}>{s.role}</span></td>
                      <td className="px-4 py-3 text-right"><span className="font-bold text-lime">{s.xp.toLocaleString()} XP</span><p className="text-[10px] text-muted">Level {s.level}</p></td>
                      <td className="px-4 py-3 text-right">{s.solvedCount}</td><td className="px-4 py-3 text-right">{s.coins}</td><td className="px-4 py-3 text-right">{s.streak}</td>
                      <td className="px-4 py-3 text-right"><button onClick={() => setEditing({ type: 'student', data: { id: s.id, name: s.name, username: s.username, college: s.college, role: s.role, xp: s.xp, coins: s.coins, streak: s.streak } })} className="rounded-lg border border-white/10 p-1.5 text-muted hover:border-lime/30 hover:text-lime" aria-label={`Edit ${s.name}`}><Edit3 className="h-3.5 w-3.5" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-3 text-xs text-muted"><span>Page {students.page} of {students.pages}</span><div className="flex gap-2"><button disabled={students.page <= 1} onClick={() => goStudentPage(students.page - 1)} className="btn-ghost btn-sm !py-1.5"><ChevronLeft className="h-3.5 w-3.5" /> Prev</button><button disabled={students.page >= students.pages} onClick={() => goStudentPage(students.page + 1)} className="btn-ghost btn-sm !py-1.5">Next <ChevronRight className="h-3.5 w-3.5" /></button></div></div>
          </div>
        )}

        {!loading && !error && tab === 'content' && (
          <div className="space-y-5">
            <div>
              <h2 className="mb-3 font-display text-xl font-bold">Worlds ({worlds.length})</h2>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {worlds.map((w) => (
                  <div key={w.id} className="card p-4">
                    <div className="flex items-start justify-between gap-2"><div><p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: w.accent }}>World {w.order}</p><p className="mt-0.5 font-display text-base font-bold">{w.title}</p><p className="font-kn text-[11px] text-muted">{w.titleKn}</p></div><div className="flex gap-1.5"><span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-bold', w.published ? 'border-lime/25 text-lime' : 'border-white/10 text-muted')}>{w.published ? 'LIVE' : 'DRAFT'}</span><button onClick={() => setEditing({ type: 'world', data: { id: w.id, title: w.title, titleKn: w.titleKn, subtitle: w.subtitle, description: w.description, descriptionKn: w.descriptionKn, minLevel: w.minLevel, estimatedHours: w.estimatedHours, published: w.published } })} className="rounded-lg border border-white/10 p-1.5 text-muted hover:text-lime"><Edit3 className="h-3.5 w-3.5" /></button></div></div>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted"><span>{w._count.lessons} lessons</span><span>{w._count.problems} problems</span><span>Level {w.minLevel}+</span><span>{w.estimatedHours}h</span></div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="mb-3 font-display text-xl font-bold">Lessons ({lessons.length}) · English + ಕನ್ನಡ</h2>
              <div className="card divide-y divide-white/[0.05]">
                {lessons.map((l) => (
                  <div key={l.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                    <span className="h-2 w-2 rounded-full" style={{ background: l.world.accent }} />
                    <div className="min-w-0 flex-1"><p className="truncate text-[12.5px] font-bold">{l.title} <span className="font-kn font-normal text-muted">· {l.titleKn}</span></p><p className="truncate text-[10px] text-muted">{l.world.title} · Lesson {l.order} · {l.minutes} min · +{l.xpReward} XP</p></div>
                    <span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-bold', l.published ? 'border-lime/25 text-lime' : 'border-white/10 text-muted')}>{l.published ? 'LIVE' : 'DRAFT'}</span>
                    <button onClick={() => openLesson(l.id)} className="btn-ghost btn-sm !py-1.5"><Edit3 className="h-3.5 w-3.5" /> Edit</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {!loading && !error && tab === 'problems' && (
          <div className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] p-4">
              <div className="relative w-full max-w-sm"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input value={problemQ} onChange={(e) => setProblemQ(e.target.value)} placeholder="Search problems…" className="input !py-2.5 !pl-9 !text-xs" /></div>
              <button onClick={() => openProblem(null)} className="btn-primary btn-sm"><Plus className="h-3.5 w-3.5" /> New problem</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-[12px]">
                <thead className="border-b border-white/[0.07] bg-white/[0.02] text-[9.5px] font-bold uppercase tracking-wider text-muted"><tr><th className="px-4 py-3">Problem</th><th className="px-4 py-3">World</th><th className="px-4 py-3">Difficulty</th><th className="px-4 py-3 text-right">Tests</th><th className="px-4 py-3 text-right">Subs</th><th className="px-4 py-3">Status</th><th className="px-4 py-3" /></tr></thead>
                <tbody>
                  {filteredProblems.map((p) => (
                    <tr key={p.id} className="border-b border-white/[0.05] last:border-0 hover:bg-white/[0.02]">
                      <td className="px-4 py-3"><p className="font-bold">{p.isBoss && <span className="mr-1 text-[#ff8da1]">★</span>}{p.title}</p><p className="font-mono text-[10px] text-muted">{p.slug}</p></td>
                      <td className="px-4 py-3 text-muted">{p.world?.title}</td>
                      <td className="px-4 py-3"><span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-bold', DIFFICULTY_STYLES[p.difficulty])}>{p.difficulty}</span></td>
                      <td className="px-4 py-3 text-right">{p.testCases.length}</td><td className="px-4 py-3 text-right">{p._count.submissions}</td>
                      <td className="px-4 py-3"><span className={cn('rounded-full border px-2 py-0.5 text-[9px] font-bold', p.published ? 'border-lime/25 text-lime' : 'border-white/10 text-muted')}>{p.published ? 'LIVE' : 'DRAFT'}</span></td>
                      <td className="px-4 py-3 text-right"><div className="flex justify-end gap-1.5"><button onClick={() => openProblem(p)} className="rounded-lg border border-white/10 p-1.5 text-muted hover:text-lime" aria-label={`Edit ${p.title}`}><Edit3 className="h-3.5 w-3.5" /></button><button onClick={() => removeProblem(p)} className="rounded-lg border border-white/10 p-1.5 text-muted hover:border-danger/30 hover:text-[#ff8da1]" aria-label={`Delete ${p.title}`}><Trash2 className="h-3.5 w-3.5" /></button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loading && !error && tab === 'mastery' && <MasteryAdmin />}
        {!loading && !error && tab === 'bosses' && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {bosses.map((b) => (
              <div key={b.id} className="card p-5">
                <div className="flex items-start justify-between gap-2"><div><p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: b.world.accent }}>{b.world.title}</p><h3 className="mt-1 font-display text-lg font-bold">{b.title}</h3></div><button onClick={() => setEditing({ type: 'boss', data: { id: b.id, title: b.title, description: b.description, requiredLevel: b.requiredLevel, xpReward: b.xpReward } })} className="rounded-lg border border-white/10 p-1.5 text-muted hover:text-lime"><Edit3 className="h-3.5 w-3.5" /></button></div>
                <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-muted">{b.description}</p>
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted"><span>Problem: <span className="font-semibold text-frost">{b.problem.title}</span></span><span>Level {b.requiredLevel}+</span><span className="text-lime">+{b.xpReward} XP</span><span>{b._count.completions} defeats</span></div>
              </div>
            ))}
          </div>
        )}

        {!loading && !error && tab === 'settings' && settings && (
          <div className="grid gap-5 xl:grid-cols-2">
            <div className="card p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold"><Zap className="h-5 w-5 text-lime" /> XP configuration</h2>
              <p className="mt-1 text-xs text-muted">Base rewards used by the API. Lesson-specific XP is stored on each lesson.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[['lessonBase', 'Lesson base XP'], ['problemBase', 'Problem base XP'], ['bossBase', 'Boss base XP'], ['firstSolveBonus', 'First solve bonus'], ['perfectQuizBonus', 'Quiz ace bonus'], ['streakBonus', 'Streak bonus']].map(([key, label]) => (
                  <div key={key}><label className="label">{label}</label><input type="number" min={0} value={settings.xp?.[key] ?? 0} onChange={(e) => setSettings({ ...settings, xp: { ...settings.xp, [key]: Number(e.target.value) } })} className="input !py-2.5" /></div>
                ))}
              </div>
              <div className="mt-5 border-t border-white/[0.06] pt-4">
                <h3 className="font-display text-base font-bold">Platform</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div><label className="label">Season name</label><input value={settings.platform?.season || ''} onChange={(e) => setSettings({ ...settings, platform: { ...settings.platform, season: e.target.value } })} className="input !py-2.5" /></div>
                  <div><label className="label">Registration</label><select value={String(settings.platform?.registrationOpen !== false)} onChange={(e) => setSettings({ ...settings, platform: { ...settings.platform, registrationOpen: e.target.value === 'true' } })} className="input !py-2.5"><option value="true">Open</option><option value="false">Closed</option></select></div>
                </div>
                <div className="mt-3"><label className="label">Announcement</label><textarea value={settings.platform?.announcement || ''} onChange={(e) => setSettings({ ...settings, platform: { ...settings.platform, announcement: e.target.value } })} rows={2} className="input resize-none !py-2.5 text-sm" /></div>
              </div>
            </div>
            <div className="card p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold"><Sparkles className="h-5 w-5 text-cyan" /> AI mentor & content</h2>
              <div className="mt-4 space-y-4">
                <div><label className="label">Mentor system prompt</label><textarea value={settings.ai?.systemPrompt || ''} onChange={(e) => setSettings({ ...settings, ai: { ...settings.ai, systemPrompt: e.target.value } })} rows={5} className="input resize-y text-[12.5px] leading-relaxed" /></div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div><label className="label">Model</label><input value={settings.ai?.model || ''} onChange={(e) => setSettings({ ...settings, ai: { ...settings.ai, model: e.target.value } })} className="input !py-2.5 text-xs font-mono" /></div>
                  <div><label className="label">Temperature</label><input type="number" step="0.1" min={0} max={1.5} value={settings.ai?.temperature ?? 0.6} onChange={(e) => setSettings({ ...settings, ai: { ...settings.ai, temperature: Number(e.target.value) } })} className="input !py-2.5" /></div>
                  <div><label className="label">AI enabled</label><select value={String(settings.ai?.enabled !== false)} onChange={(e) => setSettings({ ...settings, ai: { ...settings.ai, enabled: e.target.value === 'true' } })} className="input !py-2.5"><option value="true">Enabled</option><option value="false">Disabled (local mode)</option></select></div>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 text-[11.5px] leading-relaxed text-muted">The API uses these values on every request. Without an <span className="font-mono text-cyan">AI_API_KEY</span> in <span className="font-mono">apps/api/.env</span>, Byte transparently runs the local rule-based engine labelled “Local Mentor”.</div>
                <div className="border-t border-white/[0.06] pt-4">
                  <h3 className="font-display text-base font-bold">AI lesson draft generator</h3>
                  <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                    <input value={draftTopic} onChange={(e) => setDraftTopic(e.target.value)} placeholder="Topic, e.g. Monotonic Stack" className="input flex-1 !py-2.5 !text-xs" />
                    <select value={draftLang} onChange={(e) => setDraftLang(e.target.value as 'en' | 'kn')} className="input !w-auto !py-2.5 !text-xs"><option value="en">English</option><option value="kn">ಕನ್ನಡ</option></select>
                    <button onClick={makeDraft} disabled={draftBusy} className="btn-cyan btn-sm shrink-0">{draftBusy ? 'Drafting…' : 'Generate draft'}</button>
                  </div>
                  {draft && <div className="mt-3"><p className="mb-1.5 text-[10.5px] text-muted">Provider: <span className="font-semibold text-cyan">{draft.provider}</span> · {draft.note}</p><pre className="max-h-56 overflow-auto rounded-xl border border-white/[0.07] bg-[#080C12] p-3 font-mono text-[10.5px] leading-relaxed text-[#C7D4E2]">{JSON.stringify(draft.draft, null, 2)}</pre></div>}
                </div>
              </div>
            </div>
            <div className="xl:col-span-2"><button onClick={saveSettings} disabled={saving} className="btn-primary"><Save className="h-4 w-4" /> {saving ? 'Saving…' : 'Save all settings'}</button></div>
          </div>
        )}

        {/* ── Modals ─────────────────────────────────────── */}
        <Modal open={editing?.type === 'student'} onClose={() => setEditing(null)} title="Edit student">
          {editing?.type === 'student' && (
            <div className="space-y-3.5">
              <div><label className="label">Name</label><input value={editing.data.name} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, name: e.target.value } })} className="input" /></div>
              <div className="grid grid-cols-2 gap-3"><div><label className="label">Username</label><input value={editing.data.username} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, username: e.target.value } })} className="input" /></div><div><label className="label">Role</label><select value={editing.data.role} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, role: e.target.value } })} className="input"><option value="STUDENT">STUDENT</option><option value="ADMIN">ADMIN</option></select></div></div>
              <div><label className="label">College</label><input value={editing.data.college} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, college: e.target.value } })} className="input" /></div>
              <div className="grid grid-cols-3 gap-3"><div><label className="label">XP</label><input type="number" value={editing.data.xp} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, xp: Number(e.target.value) } })} className="input" /></div><div><label className="label">Coins</label><input type="number" value={editing.data.coins} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, coins: Number(e.target.value) } })} className="input" /></div><div><label className="label">Streak</label><input type="number" value={editing.data.streak} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, streak: Number(e.target.value) } })} className="input" /></div></div>
              <p className="text-[11px] text-muted">Changing XP automatically recalculates the student&apos;s level.</p>
              <div className="flex justify-end gap-2 pt-2"><button onClick={() => setEditing(null)} className="btn-ghost btn-sm">Cancel</button><button onClick={saveStudent} disabled={saving} className="btn-primary btn-sm"><Save className="h-3.5 w-3.5" /> {saving ? 'Saving…' : 'Save student'}</button></div>
            </div>
          )}
        </Modal>

        <Modal open={editing?.type === 'world'} onClose={() => setEditing(null)} title="Edit world">
          {editing?.type === 'world' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3"><div><label className="label">Title (EN)</label><input value={editing.data.title} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, title: e.target.value } })} className="input" /></div><div><label className="label">Title (ಕನ್ನಡ)</label><input value={editing.data.titleKn} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, titleKn: e.target.value } })} className="input font-kn" /></div></div>
              <div><label className="label">Subtitle</label><input value={editing.data.subtitle} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, subtitle: e.target.value } })} className="input" /></div>
              <div><label className="label">Description (EN)</label><textarea value={editing.data.description} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, description: e.target.value } })} rows={3} className="input resize-none text-[13px]" /></div>
              <div><label className="label">Description (ಕನ್ನಡ)</label><textarea value={editing.data.descriptionKn} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, descriptionKn: e.target.value } })} rows={3} className="input resize-none font-kn text-[13px]" /></div>
              <div className="grid grid-cols-3 gap-3"><div><label className="label">Min level</label><input type="number" value={editing.data.minLevel} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, minLevel: Number(e.target.value) } })} className="input" /></div><div><label className="label">Hours</label><input type="number" value={editing.data.estimatedHours} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, estimatedHours: Number(e.target.value) } })} className="input" /></div><div><label className="label">Published</label><select value={String(editing.data.published)} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, published: e.target.value === 'true' } })} className="input"><option value="true">Published</option><option value="false">Draft</option></select></div></div>
              <div className="flex justify-end gap-2 pt-2"><button onClick={() => setEditing(null)} className="btn-ghost btn-sm">Cancel</button><button onClick={saveWorld} disabled={saving} className="btn-primary btn-sm"><Save className="h-3.5 w-3.5" /> {saving ? 'Saving…' : 'Save world'}</button></div>
            </div>
          )}
        </Modal>

        <Modal open={editing?.type === 'lesson'} onClose={() => setEditing(null)} title="Edit lesson · bilingual content">
          {editing?.type === 'lesson' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3"><div><label className="label">Title (EN)</label><input value={editing.data.title} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, title: e.target.value } })} className="input" /></div><div><label className="label">Title (ಕನ್ನಡ)</label><input value={editing.data.titleKn} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, titleKn: e.target.value } })} className="input font-kn" /></div></div>
              <div><label className="label">Summary (EN)</label><textarea value={editing.data.summary} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, summary: e.target.value } })} rows={2} className="input resize-none text-[13px]" /></div>
              <div><label className="label">Summary (ಕನ್ನಡ)</label><textarea value={editing.data.summaryKn} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, summaryKn: e.target.value } })} rows={2} className="input resize-none font-kn text-[13px]" /></div>
              <div><label className="label">Hook (EN)</label><textarea value={editing.data.hookEn} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, hookEn: e.target.value } })} rows={2} className="input resize-none text-[13px]" /></div>
              <div><label className="label">Hook (ಕನ್ನಡ)</label><textarea value={editing.data.hookKn} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, hookKn: e.target.value } })} rows={2} className="input resize-none font-kn text-[13px]" /></div>
              <div className="grid grid-cols-3 gap-3"><div><label className="label">XP reward</label><input type="number" value={editing.data.xpReward} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, xpReward: Number(e.target.value) } })} className="input" /></div><div><label className="label">Minutes</label><input type="number" value={editing.data.minutes} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, minutes: Number(e.target.value) } })} className="input" /></div><div><label className="label">Published</label><select value={String(editing.data.published)} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, published: e.target.value === 'true' } })} className="input"><option value="true">Published</option><option value="false">Draft</option></select></div></div>
              <p className="text-[11px] text-muted">The full section bodies, quiz answer key and code example stay intact; hooks and metadata are updated here.</p>
              <div className="flex justify-end gap-2 pt-2"><button onClick={() => setEditing(null)} className="btn-ghost btn-sm">Cancel</button><button onClick={saveLesson} disabled={saving} className="btn-primary btn-sm"><Save className="h-3.5 w-3.5" /> {saving ? 'Saving…' : 'Save lesson'}</button></div>
            </div>
          )}
        </Modal>

        <Modal open={editing?.type === 'problem'} onClose={() => setEditing(null)} title={editing?.data?.id ? 'Edit problem & test cases' : 'Create a new problem'} wide>
          {editing?.type === 'problem' && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-[1fr_1fr_150px]">
                <div><label className="label">Title</label><input value={editing.data.title} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, title: e.target.value } })} className="input !py-2.5" /></div>
                <div><label className="label">Slug</label><input value={editing.data.slug} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') } })} className="input !py-2.5 font-mono text-xs" /></div>
                <div><label className="label">Difficulty</label><select value={editing.data.difficulty} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, difficulty: e.target.value } })} className="input !py-2.5"><option>EASY</option><option>MEDIUM</option><option>HARD</option></select></div>
              </div>
              <div className="grid gap-3 sm:grid-cols-4">
                <div className="sm:col-span-2"><label className="label">World</label><select value={editing.data.worldId} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, worldId: e.target.value } })} className="input !py-2.5 text-xs">{problemWorlds.map((w) => <option key={w.id} value={w.id}>{w.title}</option>)}</select></div>
                <div><label className="label">XP</label><input type="number" value={editing.data.xpReward} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, xpReward: Number(e.target.value) } })} className="input !py-2.5" /></div>
                <div><label className="label">Order</label><input type="number" value={editing.data.order} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, order: Number(e.target.value) } })} className="input !py-2.5" /></div>
              </div>
              <div className="flex flex-wrap gap-4 text-xs"><label className="inline-flex items-center gap-2"><input type="checkbox" checked={editing.data.isBoss} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, isBoss: e.target.checked } })} className="accent-lime" /> Boss problem</label><label className="inline-flex items-center gap-2"><input type="checkbox" checked={editing.data.isDaily} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, isDaily: e.target.checked } })} className="accent-amber" /> Daily challenge</label><label className="inline-flex items-center gap-2"><input type="checkbox" checked={editing.data.published} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, published: e.target.checked } })} className="accent-cyan" /> Published</label></div>
              <div><label className="label">Statement (markdown-ish: paragraphs, **bold**, `code`)</label><textarea value={editing.data.statement} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, statement: e.target.value } })} rows={4} className="input resize-y text-[12.5px]" /></div>
              <div className="grid gap-3 sm:grid-cols-3"><div><label className="label">Input format</label><textarea value={editing.data.inputFormat} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, inputFormat: e.target.value } })} rows={2} className="input resize-none text-xs" /></div><div><label className="label">Output format</label><textarea value={editing.data.outputFormat} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, outputFormat: e.target.value } })} rows={2} className="input resize-none text-xs" /></div><div><label className="label">Constraints</label><textarea value={editing.data.constraints} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, constraints: e.target.value } })} rows={2} className="input resize-none text-xs" /></div></div>
              <div className="grid gap-3 sm:grid-cols-2"><div><label className="label">Topics (comma separated)</label><input value={editing.data.topics} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, topics: e.target.value } })} className="input !py-2.5 text-xs" placeholder="Arrays, Hash Map" /></div><div><label className="label">Hints (one per line)</label><textarea value={editing.data.hints} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, hints: e.target.value } })} rows={3} className="input resize-none text-xs" /></div></div>
              <div><label className="label">Editorial approach</label><textarea value={editing.data.editorial} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, editorial: e.target.value } })} rows={2} className="input resize-y text-xs" /></div>

              <div>
                <div className="mb-2 flex items-center justify-between"><label className="label !mb-0">Test cases ({editing.data.tests.length})</label><button onClick={() => setEditing({ ...editing, data: { ...editing.data, tests: [...editing.data.tests, { input: '', expectedOutput: '', isSample: false, explanation: '' }] } })} className="btn-ghost btn-sm !py-1.5"><Plus className="h-3.5 w-3.5" /> Add test</button></div>
                <div className="max-h-[260px] space-y-2.5 overflow-y-auto pr-1">
                  {editing.data.tests.map((t: any, i: number) => (
                    <div key={i} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                      <div className="mb-2 flex items-center justify-between"><span className="text-[10px] font-bold text-muted">Test {i + 1}</span><div className="flex items-center gap-3"><label className="inline-flex items-center gap-1.5 text-[10.5px] text-muted"><input type="checkbox" checked={t.isSample} onChange={(e) => { const tests = [...editing.data.tests]; tests[i] = { ...t, isSample: e.target.checked }; setEditing({ ...editing, data: { ...editing.data, tests } }); }} className="accent-lime" /> Sample</label><button onClick={() => setEditing({ ...editing, data: { ...editing.data, tests: editing.data.tests.filter((_: any, k: number) => k !== i) } })} className="text-muted hover:text-[#ff8da1]" aria-label="Remove test"><Trash2 className="h-3.5 w-3.5" /></button></div></div>
                      <div className="grid gap-2 sm:grid-cols-2"><textarea value={t.input} onChange={(e) => { const tests = [...editing.data.tests]; tests[i] = { ...t, input: e.target.value }; setEditing({ ...editing, data: { ...editing.data, tests } }); }} rows={2} placeholder="stdin" className="rounded-lg border border-white/10 bg-[#080C12] p-2 font-mono text-[11px] outline-none" /><textarea value={t.expectedOutput} onChange={(e) => { const tests = [...editing.data.tests]; tests[i] = { ...t, expectedOutput: e.target.value }; setEditing({ ...editing, data: { ...editing.data, tests } }); }} rows={2} placeholder="expected stdout" className="rounded-lg border border-white/10 bg-[#080C12] p-2 font-mono text-[11px] outline-none" /></div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-white/[0.06] pt-4"><button onClick={() => setEditing(null)} className="btn-ghost btn-sm">Cancel</button><button onClick={saveProblem} disabled={saving} className="btn-primary btn-sm"><Save className="h-3.5 w-3.5" /> {saving ? 'Saving…' : editing.data.id ? 'Save problem' : 'Create problem'}</button></div>
            </div>
          )}
        </Modal>

        <Modal open={editing?.type === 'boss'} onClose={() => setEditing(null)} title="Edit boss battle">
          {editing?.type === 'boss' && (
            <div className="space-y-3.5">
              <div><label className="label">Title</label><input value={editing.data.title} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, title: e.target.value } })} className="input" /></div>
              <div><label className="label">Description</label><textarea value={editing.data.description} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, description: e.target.value } })} rows={3} className="input resize-none text-[13px]" /></div>
              <div className="grid grid-cols-2 gap-3"><div><label className="label">Required level</label><input type="number" value={editing.data.requiredLevel} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, requiredLevel: Number(e.target.value) } })} className="input" /></div><div><label className="label">XP reward</label><input type="number" value={editing.data.xpReward} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, xpReward: Number(e.target.value) } })} className="input" /></div></div>
              <div className="flex justify-end gap-2 pt-2"><button onClick={() => setEditing(null)} className="btn-ghost btn-sm">Cancel</button><button onClick={saveBoss} disabled={saving} className="btn-primary btn-sm"><Save className="h-3.5 w-3.5" /> {saving ? 'Saving…' : 'Save boss'}</button></div>
            </div>
          )}
        </Modal>
      </div>
    </AppShell>
  );
}

