'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle, BookOpen, Braces, Check, ChevronRight, ClipboardList, Code2, Eye, FileJson, GraduationCap, Layers, ListChecks, Loader2, Plus, RefreshCcw, Save, Trash2, Trophy, Users,
} from 'lucide-react';
import { useToast } from '@/components/Toast';
import { del, get, patch, post } from '@/lib/api';
import { cn } from '@/lib/utils';

type AdminOverview = { levels: any[] };
type Perf = { students: any[] };

const SECTION_TABS = [
  { key: 'details', label: 'Details', icon: Layers },
  { key: 'reading', label: 'Reading (EN + KN)', icon: BookOpen },
  { key: 'visual', label: 'Visual demo', icon: Eye },
  { key: 'code', label: 'Code lesson', icon: Code2 },
  { key: 'teacher', label: 'Teacher example', icon: GraduationCap },
  { key: 'mastery', label: 'Mastery test', icon: ClipboardList },
  { key: 'problems', label: 'Problems & tests', icon: Braces },
] as const;

type SectionKey = (typeof SECTION_TABS)[number]['key'];

/** Admin panel for the Python Complete Mastery engine: every level, module, topic, problem, test case and exam is editable. */
export function MasteryAdmin() {
  const { toast } = useToast();
  const [levels, setLevels] = useState<any[]>([]);
  const [perf, setPerf] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [levelKey, setLevelKey] = useState<string>('');
  const [topicId, setTopicId] = useState<string>('');
  const [showPerf, setShowPerf] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ov, pf] = await Promise.all([get<AdminOverview>('/mastery/admin/overview'), get<Perf>('/mastery/admin/performance')]);
      setLevels(ov.levels || []);
      setPerf(pf.students || []);
      setLevelKey((k) => k || ov.levels?.[0]?.key || '');
      setTopicId((id) => id || ov.levels?.[0]?.topics?.[0]?.id || '');
    } catch (e: any) {
      setError(e?.message || 'Could not load mastery admin data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const level = useMemo(() => levels.find((l) => l.key === levelKey), [levels, levelKey]);
  const topicSummary = useMemo(() => level?.topics.find((t: any) => t.id === topicId), [level, topicId]);

  if (loading) return <div className="card flex items-center gap-2 p-8 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" /> Loading Python Mastery content…</div>;
  if (error) return <div className="card p-6 text-sm text-danger">{error}</div>;

  const totalTopics = levels.reduce((n, l) => n + l.topics.length, 0);

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <p className="text-sm font-semibold">Python Complete Mastery · content control room</p>
          <p className="text-xs text-muted">{levels.length} level(s) · {totalTopics} topic(s) · every topic is edited separately (bilingual reading, visual, code lesson, teacher example, mastery test, problems, test cases, level exam).</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setShowPerf((v) => !v)} className="btn btn-ghost btn-sm"><Users className="h-3.5 w-3.5" /> Student performance ({perf.length})</button>
          <button type="button" onClick={() => void load()} className="btn btn-ghost btn-sm"><RefreshCcw className="h-3.5 w-3.5" /> Refresh</button>
        </div>
      </div>

      {showPerf && (
        <div className="card overflow-x-auto p-4">
          <div className="flex items-center gap-2"><Trophy className="h-4 w-4 text-amber-300" /><h3 className="text-sm font-semibold">Student mastery performance</h3></div>
          <p className="mt-1 text-xs text-muted">Mastery-based: completed topics, average mastery score, level exams passed and recorded exam violations.</p>
          <table className="mt-3 w-full min-w-[760px] text-left text-sm">
            <thead className="text-[11px] uppercase tracking-wider text-muted">
              <tr className="border-b border-white/[0.06]"><th className="py-2 pr-3">Student</th><th className="py-2 pr-3">Topics</th><th className="py-2 pr-3">Avg mastery</th><th className="py-2 pr-3">Levels passed</th><th className="py-2 pr-3">Exam attempts</th><th className="py-2 pr-3">Exams passed</th><th className="py-2 pr-3">Best exam</th><th className="py-2 pr-3">Violations</th><th className="py-2 pr-3">Last completed</th></tr>
            </thead>
            <tbody>
              {perf.filter((s) => s.topicsCompleted > 0 || s.examAttempts > 0).slice(0, 30).map((s) => (
                <tr key={s.id} className="border-b border-white/[0.04] text-frost/85">
                  <td className="py-2 pr-3"><p className="font-medium text-frost">{s.name}</p><p className="text-[11px] text-muted">{s.email}</p></td>
                  <td className="py-2 pr-3 font-semibold text-lime">{s.topicsCompleted}</td>
                  <td className="py-2 pr-3">{s.averageMastery}%</td>
                  <td className="py-2 pr-3">{s.levelsPassed}</td>
                  <td className="py-2 pr-3">{s.examAttempts}</td>
                  <td className="py-2 pr-3">{s.examsPassed}</td>
                  <td className="py-2 pr-3">{s.bestExamScore}%</td>
                  <td className={cn('py-2 pr-3', s.examViolations > 0 ? 'text-amber-300' : 'text-muted')}>{s.examViolations}</td>
                  <td className="py-2 pr-3 text-xs text-muted">{s.lastCompletedAt ? new Date(s.lastCompletedAt).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
              {perf.filter((s) => s.topicsCompleted > 0 || s.examAttempts > 0).length === 0 && (
                <tr><td colSpan={9} className="py-4 text-center text-xs text-muted">No student has started Python Mastery yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Levels + topics */}
        <div className="space-y-3 lg:col-span-4">
          <div className="card p-4">
            <p className="label">Level</p>
            <select className="input" value={levelKey} onChange={(e) => { setLevelKey(e.target.value); const l = levels.find((x) => x.key === e.target.value); setTopicId(l?.topics?.[0]?.id || ''); }}>
              {levels.map((l) => <option key={l.key} value={l.key}>Level {l.order} · {l.title} ({l.topics.length} topics)</option>)}
            </select>
          </div>
          {level && <LevelForm level={level} onSaved={(l) => { setLevels((ls) => ls.map((x) => (x.key === l.key ? { ...x, ...l } : x))); }} onReload={load} />}
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <p className="label !mb-0">Topics</p>
              <span className="text-[11px] text-muted">{level?.topics.length || 0} total</span>
            </div>
            <div className="mt-2 max-h-[420px] space-y-1.5 overflow-y-auto pr-1">
              {(level?.topics || []).map((t: any) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTopicId(t.id)}
                  className={cn('flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition', t.id === topicId ? 'border-lime/50 bg-lime/10 text-frost' : 'border-white/[0.06] bg-white/[0.02] text-muted hover:border-white/20 hover:text-frost')}
                >
                  <span className={cn('flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold', t.id === topicId ? 'bg-lime text-[#07090D]' : 'bg-white/10')}>{t.order}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{t.title}</span>
                    <span className="block truncate text-[10px] text-muted">{t.slug} · {t.problems} problems · {t.masteryQuestions} mastery Qs{t.published ? '' : ' · draft'}</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                </button>
              ))}
              {(!level || level.topics.length === 0) && <p className="rounded-xl border border-dashed border-white/10 p-3 text-xs text-muted">No topics in this level yet. Add the first one below.</p>}
            </div>
          </div>
          {level && <NewTopicForm level={level} onCreated={(t) => { void load().then(() => setTopicId(t.id)); }} />}
          {level && <NewModuleForm level={level} onCreated={load} />}
        </div>

        {/* Editor */}
        <div className="space-y-4 lg:col-span-8">
          {topicSummary ? (
            <TopicEditor key={topicSummary.id} topicId={topicSummary.id} summary={topicSummary} onChanged={load} />
          ) : (
            <div className="card flex flex-col items-center justify-center p-12 text-center text-sm text-muted">
              <GraduationCap className="h-8 w-8 text-muted" />
              <p className="mt-3">Select a topic to edit its content, or create a new topic.</p>
            </div>
          )}
          {level?.exam && <ExamForm level={level} exam={level.exam} onSaved={load} />}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ small forms */

function LevelForm({ level, onSaved, onReload }: { level: any; onSaved: (l: any) => void; onReload: () => void }) {
  const { toast } = useToast();
  const [form, setForm] = useState({ title: level.title, titleKn: level.titleKn, tagline: level.tagline, description: level.description, descriptionKn: level.descriptionKn, xpReward: level.xpReward, evolutionStage: level.evolutionStage, published: level.published });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setForm({ title: level.title, titleKn: level.titleKn, tagline: level.tagline, description: level.description, descriptionKn: level.descriptionKn, xpReward: level.xpReward, evolutionStage: level.evolutionStage, published: level.published });
  }, [level.id]);
  const save = async () => {
    setBusy(true);
    try {
      const res = await patch(`/mastery/admin/levels/${level.id}`, { ...form, xpReward: Number(form.xpReward) || 0 });
      onSaved(res);
      toast('success', 'Level updated');
      onReload();
    } catch (e: any) {
      toast('error', 'Could not update level', e?.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between"><p className="label !mb-0">Level settings</p><button type="button" onClick={() => void save()} disabled={busy} className="btn-primary btn-sm">{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save</button></div>
      <div className="mt-3 space-y-2.5">
        <div><label className="label">Title (EN)</label><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        <div><label className="label">Title (KN)</label><input className="input" value={form.titleKn} onChange={(e) => setForm({ ...form, titleKn: e.target.value })} /></div>
        <div><label className="label">Tagline</label><input className="input" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} /></div>
        <div><label className="label">Description (EN)</label><textarea className="input min-h-[70px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
        <div><label className="label">Description (KN)</label><textarea className="input min-h-[70px]" value={form.descriptionKn} onChange={(e) => setForm({ ...form, descriptionKn: e.target.value })} /></div>
        <div className="grid grid-cols-2 gap-2">
          <div><label className="label">XP reward</label><input type="number" className="input" value={form.xpReward} onChange={(e) => setForm({ ...form, xpReward: Number(e.target.value) })} /></div>
          <div><label className="label">Evolution stage</label><input className="input" value={form.evolutionStage} onChange={(e) => setForm({ ...form, evolutionStage: e.target.value })} /></div>
        </div>
        <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" className="h-3.5 w-3.5 accent-lime" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Published (visible to students)</label>
      </div>
    </div>
  );
}

function NewTopicForm({ level, onCreated }: { level: any; onCreated: (t: any) => void }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const nextOrder = Math.max(0, ...level.topics.map((t: any) => t.order)) + 1;
  const [form, setForm] = useState({ moduleId: level.modules[0]?.id || '', slug: '', order: nextOrder, title: '', titleKn: '', summary: '' });
  const [busy, setBusy] = useState(false);
  useEffect(() => { setForm((f) => ({ ...f, moduleId: level.modules[0]?.id || f.moduleId, order: Math.max(0, ...level.topics.map((t: any) => t.order)) + 1 })); }, [level.id]);
  const create = async () => {
    if (!form.slug || !form.title || !form.moduleId) { toast('warning', 'Slug, title and module are required'); return; }
    setBusy(true);
    try {
      const t = await post('/mastery/admin/topics', { ...form, order: Number(form.order) || nextOrder });
      toast('success', 'Topic created', 'Now fill in its reading, visual, teacher example and mastery test.');
      setOpen(false);
      onCreated(t);
    } catch (e: any) {
      toast('error', 'Could not create topic', e?.message);
    } finally {
      setBusy(false);
    }
  };
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="btn btn-ghost w-full justify-center"><Plus className="h-4 w-4" /> Add topic to this level</button>;
  return (
    <div className="card p-4">
      <p className="label">New topic</p>
      <div className="space-y-2.5">
        <div><label className="label">Module</label><select className="input" value={form.moduleId} onChange={(e) => setForm({ ...form, moduleId: e.target.value })}>{level.modules.map((m: any) => <option key={m.id} value={m.id}>{m.order} · {m.title}</option>)}</select></div>
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2"><label className="label">Slug</label><input className="input" placeholder="e.g. strings" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} /></div>
          <div><label className="label">Order</label><input type="number" className="input" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} /></div>
        </div>
        <div><label className="label">Title (EN)</label><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        <div><label className="label">Title (KN)</label><input className="input" value={form.titleKn} onChange={(e) => setForm({ ...form, titleKn: e.target.value })} /></div>
        <div><label className="label">Summary (EN)</label><textarea className="input min-h-[60px]" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} /></div>
        <div className="flex gap-2"><button type="button" onClick={() => void create()} disabled={busy} className="btn-primary btn-sm">{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Create topic</button><button type="button" onClick={() => setOpen(false)} className="btn btn-ghost btn-sm">Cancel</button></div>
      </div>
    </div>
  );
}

function NewModuleForm({ level, onCreated }: { level: any; onCreated: () => void }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const nextOrder = Math.max(0, ...level.modules.map((m: any) => m.order)) + 1;
  const [form, setForm] = useState({ order: nextOrder, title: '', titleKn: '', description: '' });
  const [busy, setBusy] = useState(false);
  const create = async () => {
    if (!form.title) { toast('warning', 'Module title is required'); return; }
    setBusy(true);
    try {
      await post('/mastery/admin/modules', { levelId: level.id, ...form, order: Number(form.order) || nextOrder });
      toast('success', 'Module created');
      setOpen(false);
      onCreated();
    } catch (e: any) {
      toast('error', 'Could not create module', e?.message);
    } finally {
      setBusy(false);
    }
  };
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="btn btn-ghost w-full justify-center"><Layers className="h-4 w-4" /> Add module</button>;
  return (
    <div className="card p-4">
      <p className="label">New module</p>
      <div className="space-y-2.5">
        <div className="grid grid-cols-3 gap-2">
          <div><label className="label">Order</label><input type="number" className="input" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} /></div>
          <div className="col-span-2"><label className="label">Title (EN)</label><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        </div>
        <div><label className="label">Title (KN)</label><input className="input" value={form.titleKn} onChange={(e) => setForm({ ...form, titleKn: e.target.value })} /></div>
        <div><label className="label">Description</label><input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
        <div className="flex gap-2"><button type="button" onClick={() => void create()} disabled={busy} className="btn-primary btn-sm"><Plus className="h-3.5 w-3.5" /> Create module</button><button type="button" onClick={() => setOpen(false)} className="btn btn-ghost btn-sm">Cancel</button></div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ topic editor */

function TopicEditor({ topicId, summary, onChanged }: { topicId: string; summary: any; onChanged: () => void }) {
  const { toast } = useToast();
  const [full, setFull] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [section, setSection] = useState<SectionKey>('details');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setFull(await get(`/mastery/admin/topics/${topicId}`));
    } catch (e: any) {
      toast('error', 'Could not load topic', e?.message);
    } finally {
      setLoading(false);
    }
  }, [topicId, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading || !full) return <div className="card flex items-center gap-2 p-8 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" /> Loading topic…</div>;

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-white/[0.06] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-lime/15 px-2 py-0.5 text-xs font-bold text-lime">Topic {full.order}</span>
          <h3 className="font-display text-xl font-bold">{full.title}</h3>
          <span className="text-xs text-muted">{full.titleKn}</span>
          <span className="ml-auto text-[11px] text-muted">slug: {full.slug}{full.published ? '' : ' · draft'}</span>
        </div>
        <div className="mt-3 flex gap-1.5 overflow-x-auto no-scrollbar">
          {SECTION_TABS.map((t) => (
            <button key={t.key} type="button" onClick={() => setSection(t.key)} className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition', section === t.key ? 'bg-lime text-[#07090D]' : 'bg-white/[0.03] text-muted hover:text-frost')}>
              <t.icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          ))}
        </div>
      </div>
      <div className="p-4">
        {section === 'details' && <DetailsForm topic={full} onSaved={setFull} />}
        {section === 'reading' && <ReadingForm key={topicId} topicId={topicId} content={full.content} onSaved={(c) => setFull({ ...full, content: c })} />}
        {section === 'visual' && <JsonPartEditor key={`${topicId}-visual`} topicId={topicId} part="visual" label="Visual demonstration (steps, labels, details, optional values/highlight, comprehension check with options + answer index)" content={full.content} onSaved={(c) => setFull({ ...full, content: c })} />}
        {section === 'code' && <JsonPartEditor key={`${topicId}-code`} topicId={topicId} part="code" label="Code lesson (syntax, runnable code, expected output, line-by-line explain, execution steps, mistakes, debug tip, try-it task)" content={full.content} onSaved={(c) => setFull({ ...full, content: c })} />}
        {section === 'teacher' && <JsonPartEditor key={`${topicId}-teacher`} topicId={topicId} part="teacher" label="Teacher-solved example (problem, input/output example, thinking steps, code, expected output, line notes, verify, why, check question)" content={full.content} onSaved={(c) => setFull({ ...full, content: c })} />}
        {section === 'mastery' && <JsonPartEditor key={`${topicId}-mastery`} topicId={topicId} part="mastery" label="Mastery test (passPercent and questions: kind MCQ/OUTPUT/ERROR, prompt EN+KN, options, answer index, explain EN+KN, tag)" content={full.content} onSaved={(c) => setFull({ ...full, content: c })} />}
        {section === 'problems' && <ProblemsEditor topicId={topicId} problems={full.problems || []} onChanged={async () => { await load(); onChanged(); }} />}
      </div>
    </div>
  );
}

function DetailsForm({ topic, onSaved }: { topic: any; onSaved: (t: any) => void }) {
  const { toast } = useToast();
  const [form, setForm] = useState({ title: topic.title, titleKn: topic.titleKn, summary: topic.summary, summaryKn: topic.summaryKn, minutes: topic.minutes, xpReward: topic.xpReward, evolutionPoints: topic.evolutionPoints, published: topic.published });
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      const res = await patch(`/mastery/admin/topics/${topic.id}`, { ...form, minutes: Number(form.minutes) || 15, xpReward: Number(form.xpReward) || 0, evolutionPoints: Number(form.evolutionPoints) || 0 });
      onSaved({ ...topic, ...res });
      toast('success', 'Topic details saved');
    } catch (e: any) {
      toast('error', 'Could not save details', e?.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="label">Title (EN)</label><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        <div><label className="label">Title (ಕನ್ನಡ)</label><input className="input" value={form.titleKn} onChange={(e) => setForm({ ...form, titleKn: e.target.value })} /></div>
      </div>
      <div><label className="label">Summary (EN)</label><textarea className="input min-h-[64px]" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} /></div>
      <div><label className="label">Summary (ಕನ್ನಡ)</label><textarea className="input min-h-[64px]" value={form.summaryKn} onChange={(e) => setForm({ ...form, summaryKn: e.target.value })} /></div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div><label className="label">Minutes</label><input type="number" className="input" value={form.minutes} onChange={(e) => setForm({ ...form, minutes: Number(e.target.value) })} /></div>
        <div><label className="label">XP reward</label><input type="number" className="input" value={form.xpReward} onChange={(e) => setForm({ ...form, xpReward: Number(e.target.value) })} /></div>
        <div><label className="label">Evolution points</label><input type="number" className="input" value={form.evolutionPoints} onChange={(e) => setForm({ ...form, evolutionPoints: Number(e.target.value) })} /></div>
      </div>
      <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" className="h-3.5 w-3.5 accent-lime" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Published (students can open this topic)</label>
      <button type="button" onClick={() => void save()} disabled={busy} className="btn-primary btn-sm">{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save details</button>
    </div>
  );
}

const READING_FIELDS: { key: string; label: string; long?: boolean }[] = [
  { key: 'what', label: 'What is it?', long: true },
  { key: 'why', label: 'Why do we need it?', long: true },
  { key: 'how', label: 'How does it work?', long: true },
  { key: 'when', label: 'When should we use it?', long: true },
  { key: 'real', label: 'Where is it used in real applications?', long: true },
  { key: 'internal', label: 'What happens internally?', long: true },
  { key: 'example', label: 'Real-world example', long: true },
  { key: 'analogy', label: 'Beginner-friendly analogy', long: true },
];

function ReadingForm({ topicId, content, onSaved }: { topicId: string; content: any; onSaved: (c: any) => void }) {
  const { toast } = useToast();
  const [en, setEn] = useState<any>(content?.reading?.en || {});
  const [kn, setKn] = useState<any>(content?.reading?.kn || {});
  const [rulesEn, setRulesEn] = useState((content?.reading?.en?.rules || []).join('\n'));
  const [mistakesEn, setMistakesEn] = useState((content?.reading?.en?.mistakes || []).join('\n'));
  const [rulesKn, setRulesKn] = useState((content?.reading?.kn?.rules || []).join('\n'));
  const [mistakesKn, setMistakesKn] = useState((content?.reading?.kn?.mistakes || []).join('\n'));
  const [busy, setBusy] = useState(false);

  const lines = (v: string) => v.split('\n').map((s) => s.trim()).filter(Boolean);

  const save = async () => {
    const reading = {
      en: { ...en, rules: lines(rulesEn), mistakes: lines(mistakesEn) },
      kn: { ...kn, rules: lines(rulesKn), mistakes: lines(mistakesKn) },
    };
    setBusy(true);
    try {
      const res = await patch(`/mastery/admin/topics/${topicId}`, { content: { reading } });
      onSaved(res.content);
      toast('success', 'Reading saved (EN + KN)', 'The understanding check is regenerated from the new rules and mistakes.');
    } catch (e: any) {
      toast('error', 'Could not save reading', e?.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-xs leading-relaxed text-muted">Every topic has its own explanation. Write the English and Kannada versions separately — the understanding check is generated from the rules and mistakes, so keep both accurate.</p>
      {(['en', 'kn'] as const).map((lang) => {
        const side = lang === 'en' ? en : kn;
        const setSide = lang === 'en' ? setEn : setKn;
        const rules = lang === 'en' ? rulesEn : rulesKn;
        const setRules = lang === 'en' ? setRulesEn : setRulesKn;
        const mistakes = lang === 'en' ? mistakesEn : mistakesKn;
        const setMistakes = lang === 'en' ? setMistakesEn : setMistakesKn;
        return (
          <div key={lang} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-cyan">{lang === 'en' ? 'English explanation' : 'Kannada explanation (ಕನ್ನಡ)'}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {READING_FIELDS.map((f) => (
                <div key={f.key} className="sm:col-span-2">
                  <label className="label">{f.label} {lang === 'kn' ? '(ಕನ್ನಡ)' : ''}</label>
                  <textarea className="input min-h-[76px]" value={side[f.key] || ''} onChange={(e) => setSide({ ...side, [f.key]: e.target.value })} />
                </div>
              ))}
              <div>
                <label className="label">Important rules — one per line</label>
                <textarea className="input min-h-[120px]" value={rules} onChange={(e) => setRules(e.target.value)} placeholder="One rule per line" />
              </div>
              <div>
                <label className="label">Common mistakes — one per line</label>
                <textarea className="input min-h-[120px]" value={mistakes} onChange={(e) => setMistakes(e.target.value)} placeholder="One mistake per line" />
              </div>
            </div>
          </div>
        );
      })}
      <button type="button" onClick={() => void save()} disabled={busy} className="btn-primary btn-sm">{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save reading (EN + KN)</button>
    </div>
  );
}

function JsonPartEditor({ topicId, part, label, content, onSaved }: { topicId: string; part: string; label: string; content: any; onSaved: (c: any) => void }) {
  const { toast } = useToast();
  const original = useMemo(() => JSON.stringify(content?.[part] ?? {}, null, 2), [content, part]);
  const [text, setText] = useState(original);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setText(original);
    setError('');
  }, [original]);

  const save = async () => {
    let parsed: any;
    try {
      parsed = JSON.parse(text);
    } catch (e: any) {
      setError(`Invalid JSON: ${e?.message || 'syntax error'}`);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await patch(`/mastery/admin/topics/${topicId}`, { content: { [part]: parsed } });
      onSaved(res.content);
      toast('success', `${part} saved`, 'The server validated the structure and stored it.');
    } catch (e: any) {
      setError(e?.message || 'Could not save');
      toast('error', 'Not saved', e?.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">{part} · structured content</p>
          <p className="max-w-2xl text-xs leading-relaxed text-muted">{label}. Edit the JSON and save — the server validates every required field before accepting it (wrong shapes are rejected with a 400 and nothing is overwritten).</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => { setText(original); setError(''); }} className="btn btn-ghost btn-sm"><RefreshCcw className="h-3.5 w-3.5" /> Reset</button>
          <button
            type="button"
            onClick={() => {
              try {
                setText(JSON.stringify(JSON.parse(text), null, 2));
                setError('');
              } catch (e: any) {
                setError(`Invalid JSON: ${e?.message || 'syntax error'}`);
              }
            }}
            className="btn btn-ghost btn-sm"
          >
            <FileJson className="h-3.5 w-3.5" /> Format
          </button>
          <button type="button" onClick={() => void save()} disabled={busy} className="btn-primary btn-sm">{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save {part}</button>
        </div>
      </div>
      {error && <div className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/[0.06] p-3 text-xs text-red-200"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span className="whitespace-pre-wrap break-words">{error}</span></div>}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        className="h-[520px] w-full resize-y rounded-xl border border-white/10 bg-[#0A0F16] p-3.5 font-mono text-[12px] leading-relaxed text-frost focus:border-cyan/50 focus:outline-none focus:ring-2 focus:ring-cyan/15"
      />
    </div>
  );
}

function ProblemsEditor({ topicId, problems, onChanged }: { topicId: string; problems: any[]; onChanged: () => Promise<void> | void }) {
  const { toast } = useToast();
  const [openId, setOpenId] = useState<string | null>(problems[0]?.id || null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ kind: 'LOGIC', slug: '', title: '', titleKn: '', difficulty: 'EASY', statement: '', statementKn: '', inputFormat: '', outputFormat: '', constraints: '', hints: '', starterCode: '# Read input with input()\n', sampleInput: '', sampleOutput: '' });
  const [busy, setBusy] = useState(false);

  const create = async () => {
    if (!form.slug || !form.title || !form.statement || !form.sampleOutput) {
      toast('warning', 'Slug, title, statement and a sample test output are required');
      return;
    }
    setBusy(true);
    try {
      await post(`/mastery/admin/topics/${topicId}/problems`, {
        kind: form.kind, slug: form.slug, title: form.title, titleKn: form.titleKn, difficulty: form.difficulty, statement: form.statement, statementKn: form.statementKn,
        inputFormat: form.inputFormat, outputFormat: form.outputFormat, constraints: form.constraints,
        hints: form.hints.split('\n').map((s) => s.trim()).filter(Boolean), starterCode: form.starterCode,
        examples: [{ input: form.sampleInput, output: form.sampleOutput, explanation: '' }],
        tests: [{ input: form.sampleInput, expectedOutput: form.sampleOutput, isSample: true }],
      });
      toast('success', 'Problem created', 'Add more hidden test cases so the judge can verify solutions properly.');
      setAdding(false);
      setForm({ ...form, slug: '', title: '', titleKn: '', statement: '', statementKn: '', hints: '', sampleInput: '', sampleOutput: '' });
      await onChanged();
    } catch (e: any) {
      toast('error', 'Could not create problem', e?.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs leading-relaxed text-muted">Independent challenge (exactly one, unlocked after the teacher example) and logic problems (3–5, unlocked after independent coding). Each problem stores statement, hints, starter scaffold, samples and hidden tests. Students never see this data.</p>
        <button type="button" onClick={() => setAdding((v) => !v)} className="btn-primary btn-sm"><Plus className="h-3.5 w-3.5" /> {adding ? 'Close' : 'Add problem'}</button>
      </div>

      {adding && (
        <div className="rounded-2xl border border-lime/25 bg-lime/[0.04] p-4">
          <p className="label">New problem</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label">Kind</label><select className="input" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}><option value="LOGIC">LOGIC</option><option value="INDEPENDENT">INDEPENDENT</option></select></div>
            <div><label className="label">Slug (unique)</label><input className="input" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} /></div>
            <div><label className="label">Title (EN)</label><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div><label className="label">Title (KN)</label><input className="input" value={form.titleKn} onChange={(e) => setForm({ ...form, titleKn: e.target.value })} /></div>
            <div><label className="label">Difficulty</label><select className="input" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}><option>EASY</option><option>MEDIUM</option><option>HARD</option></select></div>
            <div><label className="label">Input format</label><input className="input" value={form.inputFormat} onChange={(e) => setForm({ ...form, inputFormat: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label">Statement (EN)</label><textarea className="input min-h-[80px]" value={form.statement} onChange={(e) => setForm({ ...form, statement: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label">Statement (KN)</label><textarea className="input min-h-[70px]" value={form.statementKn} onChange={(e) => setForm({ ...form, statementKn: e.target.value })} /></div>
            <div><label className="label">Output format</label><input className="input" value={form.outputFormat} onChange={(e) => setForm({ ...form, outputFormat: e.target.value })} /></div>
            <div><label className="label">Constraints</label><input className="input" value={form.constraints} onChange={(e) => setForm({ ...form, constraints: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label">Hints — one per line (never include the solution)</label><textarea className="input min-h-[70px]" value={form.hints} onChange={(e) => setForm({ ...form, hints: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label">Starter code</label><textarea className="input min-h-[70px] font-mono text-[12px]" value={form.starterCode} onChange={(e) => setForm({ ...form, starterCode: e.target.value })} /></div>
            <div><label className="label">Sample input</label><textarea className="input min-h-[54px] font-mono text-[12px]" value={form.sampleInput} onChange={(e) => setForm({ ...form, sampleInput: e.target.value })} /></div>
            <div><label className="label">Sample output</label><textarea className="input min-h-[54px] font-mono text-[12px]" value={form.sampleOutput} onChange={(e) => setForm({ ...form, sampleOutput: e.target.value })} /></div>
          </div>
          <button type="button" onClick={() => void create()} disabled={busy} className="btn-primary btn-sm mt-3">{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Create problem</button>
        </div>
      )}

      {problems.map((p) => (
        <div key={p.id} className="rounded-2xl border border-white/[0.07] bg-white/[0.02]">
          <button type="button" onClick={() => setOpenId(openId === p.id ? null : p.id)} className="flex w-full items-center gap-2.5 p-3.5 text-left">
            <span className={cn('rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase', p.kind === 'INDEPENDENT' ? 'bg-lime/15 text-lime' : 'bg-cyan/10 text-cyan')}>{p.kind}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{p.order}. {p.title}</span>
              <span className="block truncate text-[11px] text-muted">{p.slug} · {p.difficulty} · {p.testCases.length} test case(s){p.published ? '' : ' · unpublished'}</span>
            </span>
            <ChevronRight className={cn('h-4 w-4 text-muted transition', openId === p.id && 'rotate-90')} />
          </button>
          {openId === p.id && <ProblemForm problem={p} onChanged={onChanged} />}
        </div>
      ))}
      {problems.length === 0 && <p className="rounded-xl border border-dashed border-white/10 p-4 text-center text-xs text-muted">No problems yet — add the independent challenge and 3–5 logic problems.</p>}
    </div>
  );
}

function ProblemForm({ problem, onChanged }: { problem: any; onChanged: () => Promise<void> | void }) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    title: problem.title, titleKn: problem.titleKn, difficulty: problem.difficulty, statement: problem.statement, statementKn: problem.statementKn,
    inputFormat: problem.inputFormat, outputFormat: problem.outputFormat, constraints: problem.constraints,
    hints: ((problem.hints || []) as string[]).join('\n'), starterCode: (problem.starterCode || '') as string, xpReward: problem.xpReward, published: problem.published,
  });
  const [tests, setTests] = useState<any[]>(() => (problem.testCases || []).map((t: any) => ({ input: t.input, expectedOutput: t.expectedOutput, isSample: t.isSample })));
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      await patch(`/mastery/admin/problems/${problem.id}`, {
        ...form, xpReward: Number(form.xpReward) || 0,
        hints: form.hints.split('\n').map((s) => s.trim()).filter(Boolean),
        tests: tests.map((t) => ({ input: t.input, expectedOutput: t.expectedOutput, isSample: !!t.isSample })),
      });
      toast('success', 'Problem saved', 'Statement, hints, starter and test cases are stored.');
      await onChanged();
    } catch (e: any) {
      toast('error', 'Could not save problem', e?.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await del(`/mastery/admin/problems/${problem.id}`);
      toast('success', 'Problem deleted');
      await onChanged();
    } catch (e: any) {
      toast('error', 'Could not delete problem', e?.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-3 border-t border-white/[0.06] p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="label">Title (EN)</label><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        <div><label className="label">Title (KN)</label><input className="input" value={form.titleKn} onChange={(e) => setForm({ ...form, titleKn: e.target.value })} /></div>
        <div className="sm:col-span-2"><label className="label">Statement (EN)</label><textarea className="input min-h-[96px]" value={form.statement} onChange={(e) => setForm({ ...form, statement: e.target.value })} /></div>
        <div className="sm:col-span-2"><label className="label">Statement (KN)</label><textarea className="input min-h-[80px]" value={form.statementKn} onChange={(e) => setForm({ ...form, statementKn: e.target.value })} /></div>
        <div><label className="label">Input format</label><input className="input" value={form.inputFormat} onChange={(e) => setForm({ ...form, inputFormat: e.target.value })} /></div>
        <div><label className="label">Output format</label><input className="input" value={form.outputFormat} onChange={(e) => setForm({ ...form, outputFormat: e.target.value })} /></div>
        <div><label className="label">Constraints</label><input className="input" value={form.constraints} onChange={(e) => setForm({ ...form, constraints: e.target.value })} /></div>
        <div><label className="label">Difficulty</label><select className="input" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}><option>EASY</option><option>MEDIUM</option><option>HARD</option></select></div>
        <div className="sm:col-span-2"><label className="label">Progressive hints — one per line</label><textarea className="input min-h-[76px]" value={form.hints} onChange={(e) => setForm({ ...form, hints: e.target.value })} /></div>
        <div className="sm:col-span-2"><label className="label">Starter code</label><textarea className="input min-h-[76px] font-mono text-[12px]" value={form.starterCode} onChange={(e) => setForm({ ...form, starterCode: e.target.value })} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">XP reward</label><input type="number" className="input" value={form.xpReward} onChange={(e) => setForm({ ...form, xpReward: Number(e.target.value) })} /></div>
          <label className="mt-6 flex items-center gap-2 text-xs text-muted"><input type="checkbox" className="h-3.5 w-3.5 accent-lime" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Published</label>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <p className="label !mb-0">Test cases · {tests.length} (sample cases are shown to students; hidden cases never leave the server)</p>
          <button type="button" onClick={() => setTests((ts) => [...ts, { input: '', expectedOutput: '', isSample: false }])} className="btn btn-ghost btn-sm"><Plus className="h-3.5 w-3.5" /> Add test</button>
        </div>
        <div className="mt-2 space-y-2">
          {tests.map((t, i) => (
            <div key={i} className="grid gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 sm:grid-cols-12">
              <div className="sm:col-span-4"><label className="label">Input {i + 1}</label><textarea className="input min-h-[52px] font-mono text-[12px]" value={t.input} onChange={(e) => setTests((ts) => ts.map((x, xi) => (xi === i ? { ...x, input: e.target.value } : x)))} /></div>
              <div className="sm:col-span-4"><label className="label">Expected output</label><textarea className="input min-h-[52px] font-mono text-[12px]" value={t.expectedOutput} onChange={(e) => setTests((ts) => ts.map((x, xi) => (xi === i ? { ...x, expectedOutput: e.target.value } : x)))} /></div>
              <div className="flex items-center justify-between gap-2 sm:col-span-4">
                <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" className="h-3.5 w-3.5 accent-lime" checked={!!t.isSample} onChange={(e) => setTests((ts) => ts.map((x, xi) => (xi === i ? { ...x, isSample: e.target.checked } : x)))} /> Sample</label>
                <button type="button" onClick={() => setTests((ts) => ts.filter((_, xi) => xi !== i))} className="btn btn-ghost btn-sm !px-2 text-danger"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
          {tests.length === 0 && <p className="rounded-xl border border-dashed border-white/10 p-3 text-xs text-muted">No test cases — students cannot be judged without them.</p>}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => void save()} disabled={busy} className="btn-primary btn-sm">{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save problem</button>
        <button type="button" onClick={() => void remove()} disabled={deleting} className="btn btn-ghost btn-sm text-danger">{deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />} Delete problem</button>
      </div>
    </div>
  );
}

function ExamForm({ level, exam, onSaved }: { level: any; exam: any; onSaved: () => void }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: exam.title, titleKn: exam.titleKn, description: exam.description, durationMinutes: exam.durationMinutes, passPercent: exam.passPercent, maxViolations: exam.maxViolations, violationPolicy: exam.violationPolicy, published: exam.published });
  const [questions, setQuestions] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const openEditor = async () => {
    setOpen(true);
    setError('');
    try {
      // The overview only exposes counts — load the full exam (with questions) from the admin endpoint.
      const res = await get(`/mastery/admin/levels/${level.id}/exam`);
      const e = res.exam || {};
      setForm({ title: e.title ?? '', titleKn: e.titleKn ?? '', description: e.description ?? '', durationMinutes: e.durationMinutes ?? 30, passPercent: e.passPercent ?? 60, maxViolations: e.maxViolations ?? 3, violationPolicy: e.violationPolicy ?? 'AUTO_SUBMIT', published: e.published ?? true });
      setQuestions(JSON.stringify(e.questions ?? [], null, 2));
    } catch (e: any) {
      setError(e?.message || 'Could not load the exam');
      setQuestions('[]');
    }
  };

  const save = async (withQuestions: boolean) => {
    setBusy(true);
    setError('');
    try {
      const payload: any = { ...form, durationMinutes: Number(form.durationMinutes) || 30, passPercent: Number(form.passPercent) || 60, maxViolations: Number(form.maxViolations) || 3 };
      if (withQuestions) {
        let parsed: any;
        try {
          parsed = JSON.parse(questions);
        } catch (e: any) {
          setError(`Questions JSON is invalid: ${e?.message}`);
          setBusy(false);
          return;
        }
        payload.questions = parsed;
      }
      await patch(`/mastery/admin/levels/${level.id}/exam`, payload);
      toast('success', 'Exam saved', withQuestions ? 'Questions validated and stored — answer keys stay hidden until submission.' : 'Exam configuration updated.');
      onSaved();
    } catch (e: any) {
      setError(e?.message || 'Could not save exam');
      toast('error', 'Could not save exam', e?.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">Level final mock exam · {exam.title}</p>
          <p className="text-xs text-muted">{exam.questionCount} questions · {exam.durationMinutes} min · pass {exam.passPercent}% · {exam.maxViolations} violations → {exam.violationPolicy}</p>
        </div>
        <button type="button" onClick={() => (open ? setOpen(false) : void openEditor())} className="btn-primary btn-sm"><ClipboardList className="h-3.5 w-3.5" /> {open ? 'Close exam editor' : 'Edit exam'}</button>
      </div>
      {open && (
        <div className="mt-4 space-y-3 border-t border-white/[0.06] pt-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label">Title (EN)</label><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div><label className="label">Title (KN)</label><input className="input" value={form.titleKn} onChange={(e) => setForm({ ...form, titleKn: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label">Description</label><textarea className="input min-h-[64px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div><label className="label">Duration (minutes)</label><input type="number" className="input" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })} /></div>
            <div><label className="label">Pass percent</label><input type="number" className="input" value={form.passPercent} onChange={(e) => setForm({ ...form, passPercent: Number(e.target.value) })} /></div>
            <div><label className="label">Max violations</label><input type="number" className="input" value={form.maxViolations} onChange={(e) => setForm({ ...form, maxViolations: Number(e.target.value) })} /></div>
            <div><label className="label">Violation policy</label><select className="input" value={form.violationPolicy} onChange={(e) => setForm({ ...form, violationPolicy: e.target.value })}><option value="AUTO_SUBMIT">AUTO_SUBMIT</option><option value="PAUSE">PAUSE</option><option value="WARN_ONLY">WARN_ONLY</option></select></div>
          </div>
          <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" className="h-3.5 w-3.5 accent-lime" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Published</label>
          <div>
            <p className="label">Questions · JSON (MCQ / OUTPUT / ERROR with options + answer index + optional variants; CODE with statement, examples, hints, hidden tests and reference solution used only for validation)</p>
            <textarea value={questions} onChange={(e) => setQuestions(e.target.value)} spellCheck={false} className="mt-1 h-[360px] w-full resize-y rounded-xl border border-white/10 bg-[#0A0F16] p-3.5 font-mono text-[12px] leading-relaxed text-frost focus:border-cyan/50 focus:outline-none" />
          </div>
          {error && <div className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/[0.06] p-3 text-xs text-red-200"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span className="whitespace-pre-wrap break-words">{error}</span></div>}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => void save(false)} disabled={busy} className="btn-primary btn-sm">{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save settings</button>
            <button type="button" onClick={() => void save(true)} disabled={busy} className="btn btn-ghost btn-sm">{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Save settings + questions</button>
          </div>
        </div>
      )}
    </div>
  );
}
