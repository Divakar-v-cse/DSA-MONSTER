'use client';

import { useCallback, useEffect, useState } from 'react';
import { Archive, ArchiveRestore, ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, RefreshCcw, Save, Trash2, X } from 'lucide-react';
import { adminGet, adminPatch, adminPost } from '@/lib/adminApi';
import { btnGhost, btnPrimary, ErrorBox, Field, inputCls, Loading, ModalBox, Panel, textareaCls } from './portalUi';

const LANGS = ['python', 'c', 'cpp', 'java', 'javascript'];
const KIND_LABEL: Record<string, string> = { MCQ: 'Multiple choice', OUTPUT: 'Predict output', DEBUG: 'Debug it', CODING: 'Coding task' };
const statusCls: Record<string, string> = {
  PUBLISHED: 'border-lime/40 text-lime', DRAFT: 'border-amber/40 text-amber', ARCHIVED: 'border-white/20 text-muted',
};

type QForm = { kind: string; points: number; prompt: string; promptKn: string; optionsText: string; answer: string; explanation: string; language: string; arenaProblemSlug: string };
type ExamForm = { slug: string; kind: string; languageKey: string; title: string; titleKn: string; description: string; durationMin: number; passPercent: number; maxAttempts: number; requiresTopicsOf: string; requiresCertsOf: string; questions: QForm[] };

const blankQ = (kind: string): QForm => ({ kind, points: kind === 'MCQ' ? 1 : kind === 'CODING' ? 6 : 2, prompt: '', promptKn: '', optionsText: kind === 'MCQ' ? '' : '', answer: '', explanation: '', language: kind === 'CODING' ? 'python' : '', arenaProblemSlug: '' });
const blankForm = (): ExamForm => ({ slug: '', kind: 'TRACK', languageKey: 'python', title: '', titleKn: '', description: '', durationMin: 45, passPercent: 70, maxAttempts: 3, requiresTopicsOf: 'python', requiresCertsOf: '', questions: [] });

function fromDetail(d: any): ExamForm {
  return {
    slug: d.slug, kind: d.kind, languageKey: d.languageKey || 'python', title: d.title || '', titleKn: d.titleKn || '', description: d.description || '',
    durationMin: d.durationMin, passPercent: d.passPercent, maxAttempts: d.maxAttempts, requiresTopicsOf: d.requiresTopicsOf || '', requiresCertsOf: d.requiresCertsOf || '',
    questions: (d.questions || []).map((q: any) => ({
      kind: q.kind, points: q.points, prompt: q.prompt || '', promptKn: q.promptKn || '',
      optionsText: Array.isArray(q.options) ? q.options.join('\n') : '', answer: q.kind === 'MCQ' ? String(q.answer ?? '') : (q.answer || ''),
      explanation: q.explanation || '', language: q.language || 'python', arenaProblemSlug: q.arenaProblemSlug || '',
    })),
  };
}

function payload(f: ExamForm) {
  return {
    slug: f.slug.trim(), kind: f.kind, languageKey: f.kind === 'TRACK' ? f.languageKey : null, scope: f.kind === 'DSA' ? 'DSA' : f.languageKey,
    title: f.title, titleKn: f.titleKn || null, description: f.description, durationMin: Number(f.durationMin), passPercent: Number(f.passPercent), maxAttempts: Number(f.maxAttempts),
    requiresTopicsOf: f.requiresTopicsOf || null, requiresCertsOf: f.requiresCertsOf || null,
    questions: f.questions.map((q) => ({
      kind: q.kind, points: Number(q.points), prompt: q.prompt, promptKn: q.promptKn || null,
      ...(q.kind === 'MCQ' ? { options: q.optionsText.split('\n').map((s) => s.trim()).filter(Boolean), answer: String(q.answer).trim() } : {}),
      ...(q.kind === 'OUTPUT' || q.kind === 'DEBUG' ? { answer: q.answer, explanation: q.explanation || null } : {}),
      ...(q.kind === 'CODING' ? { language: q.language, arenaProblemSlug: q.arenaProblemSlug.trim() } : {}),
    })),
  };
}

export function ExamsAdmin() {
  const [rows, setRows] = useState<any[] | null>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState<ExamForm | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(() => {
    setError('');
    adminGet('/final-exams').then(setRows).catch((e) => setError(e.message || 'Could not load exam definitions.'));
  }, []);
  useEffect(load, [load]);

  const openNew = () => { setEditingId(null); setErrors([]); setMsg(''); setForm(blankForm()); };
  const openEdit = async (id: string) => {
    setErrors([]); setMsg('');
    try { const d = await adminGet(`/final-exams/${id}`); setEditingId(id); setForm(fromDetail(d)); } catch (e: any) { setError(e.message); }
  };
  const set = (patch: Partial<ExamForm>) => setForm((f) => (f ? { ...f, ...patch } : f));
  const setQ = (i: number, patch: Partial<QForm>) => setForm((f) => (f ? { ...f, questions: f.questions.map((q, k) => (k === i ? { ...q, ...patch } : q)) } : f));
  const addQ = (kind: string) => setForm((f) => (f ? { ...f, questions: [...f.questions, blankQ(kind)] } : f));
  const delQ = (i: number) => setForm((f) => (f ? { ...f, questions: f.questions.filter((_, k) => k !== i) } : f));
  const moveQ = (i: number, dir: -1 | 1) => setForm((f) => {
    if (!f) return f;
    const j = i + dir;
    if (j < 0 || j >= f.questions.length) return f;
    const qs = [...f.questions];
    [qs[i], qs[j]] = [qs[j], qs[i]];
    return { ...f, questions: qs };
  });

  const save = async () => {
    if (!form) return;
    setBusy(true); setErrors([]); setMsg('');
    try {
      const body = payload(form);
      const saved = editingId ? await adminPatch(`/final-exams/${editingId}`, body) : await adminPost('/final-exams', body);
      setEditingId(saved.id);
      setForm(fromDetail(saved));
      setMsg(saved.published ? 'Saved. Exam is published.' : 'Saved as draft. Publish it when it is ready.');
      load();
    } catch (e: any) {
      setErrors(Array.isArray(e?.payload?.errors) ? e.payload.errors : [e.message || 'Save failed']);
    } finally { setBusy(false); }
  };

  const action = async (id: string, act: 'publish' | 'unpublish' | 'archive' | 'restore') => {
    setBusy(true); setMsg(''); setErrors([]);
    try {
      const updated = await adminPost(`/final-exams/${id}/${act}`, {});
      setMsg(`Exam ${act === 'publish' ? 'published' : act === 'unpublish' ? 'moved to draft' : act === 'archive' ? 'archived' : 'restored to draft'}.`);
      if (editingId === id) setForm(fromDetail(updated));
      load();
    } catch (e: any) {
      const errs = Array.isArray(e?.payload?.errors) ? e.payload.errors : [e.message || 'Action failed'];
      setErrors(errs);
      if (editingId === id) setMsg('');
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-frost">Final examinations</h1>
          <p className="mt-1 max-w-2xl text-xs text-muted">Create and edit exam definitions: MCQ, output prediction, debugging and coding (judged by the Arena sandbox). Drafts are invisible to students; publishing validates question count, marks, passing criteria and language. Every action is audited.</p>
        </div>
        <div className="flex gap-2">
          <button className={btnGhost} onClick={load}><RefreshCcw className="h-3.5 w-3.5" /> Refresh</button>
          <button className={btnPrimary} onClick={openNew}><Plus className="h-3.5 w-3.5" /> New exam</button>
        </div>
      </div>

      {error && <ErrorBox message={error} onRetry={load} />}
      {msg && <p className="rounded-lg border border-cyan/30 bg-cyan/5 px-3 py-2 text-xs text-cyan">{msg}</p>}
      {errors.length > 0 && !form && (
        <ul className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger">{errors.map((e, i) => <li key={i}>• {e}</li>)}</ul>
      )}

      <Panel title="Exam definitions">
        {!rows ? <Loading /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="font-mono text-[10px] uppercase tracking-wider text-muted"><tr><th className="px-2 py-2">Exam</th><th className="px-2 py-2">Type</th><th className="px-2 py-2">Questions</th><th className="px-2 py-2">Points</th><th className="px-2 py-2">Pass</th><th className="px-2 py-2">Min</th><th className="px-2 py-2">Tries</th><th className="px-2 py-2">Certs</th><th className="px-2 py-2">Status</th><th /></tr></thead>
              <tbody>
                {rows.map((e) => (
                  <tr key={e.id} className="border-t border-white/5 align-middle">
                    <td className="px-2 py-2"><p className="text-frost">{e.title}</p><p className="font-mono text-[10.5px] text-muted">{e.slug}</p></td>
                    <td className="px-2 py-2 text-muted">{e.kind === 'DSA' ? 'DSA final' : `${String(e.languageKey || '').toUpperCase()} track`}</td>
                    <td className="px-2 py-2 font-mono">{e.questionCount}</td>
                    <td className="px-2 py-2 font-mono">{e.totalPoints}</td>
                    <td className="px-2 py-2 font-mono">{e.passPercent}%</td>
                    <td className="px-2 py-2 font-mono">{e.durationMin}</td>
                    <td className="px-2 py-2 font-mono">{e.maxAttempts}</td>
                    <td className="px-2 py-2 font-mono">{e.certificatesIssued}</td>
                    <td className="px-2 py-2"><span className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] ${statusCls[e.status] || ''}`}>{e.status}</span></td>
                    <td className="px-2 py-2">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <button className={btnGhost} onClick={() => openEdit(e.id)}><Pencil className="h-3 w-3" /> Edit</button>
                        {e.status === 'PUBLISHED' && <button className={btnGhost} onClick={() => action(e.id, 'unpublish')} disabled={busy}><EyeOff className="h-3 w-3" /> Unpublish</button>}
                        {e.status === 'DRAFT' && <button className={btnGhost} onClick={() => action(e.id, 'publish')} disabled={busy}><Eye className="h-3 w-3" /> Publish</button>}
                        {e.status !== 'ARCHIVED' && <button className={btnGhost} onClick={() => action(e.id, 'archive')} disabled={busy}><Archive className="h-3 w-3" /> Archive</button>}
                        {e.status === 'ARCHIVED' && <button className={btnGhost} onClick={() => action(e.id, 'restore')} disabled={busy}><ArchiveRestore className="h-3 w-3" /> Restore</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {form && (
        <ModalBox open={!!form} title={editingId ? `Edit exam · ${form.slug}` : 'New final exam'} onClose={() => { setForm(null); setErrors([]); }} wide>
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Slug (immutable)"><input className={inputCls} value={form.slug} disabled={!!editingId} onChange={(e) => set({ slug: e.target.value })} placeholder="final-python-2027" /></Field>
              <Field label="Kind"><select className={inputCls} value={form.kind} disabled={!!editingId} onChange={(e) => { const kind = e.target.value; set({ kind, requiresTopicsOf: kind === 'DSA' ? 'ALL' : form.languageKey, requiresCertsOf: kind === 'DSA' ? 'ALL' : '' }); }}><option value="TRACK">TRACK (language)</option><option value="DSA">DSA (comprehensive)</option></select></Field>
              {form.kind === 'TRACK' ? (
                <Field label="Language (scope)"><select className={inputCls} value={form.languageKey} disabled={!!editingId || form.kind !== 'TRACK'} onChange={(e) => set({ languageKey: e.target.value, requiresTopicsOf: e.target.value })}>{LANGS.map((l) => <option key={l} value={l}>{l}</option>)}</select></Field>
              ) : <Field label="Scope"><input className={inputCls} value="DSA" disabled /></Field>}
              <Field label="Title"><input className={inputCls} value={form.title} onChange={(e) => set({ title: e.target.value })} /></Field>
              <Field label="Title (Kannada, optional)"><input className={inputCls} value={form.titleKn} onChange={(e) => set({ titleKn: e.target.value })} /></Field>
              <Field label="Requires lessons of"><select className={inputCls} value={form.requiresTopicsOf} onChange={(e) => set({ requiresTopicsOf: e.target.value })}><option value="">— none —</option><option value="ALL">ALL tracks</option>{LANGS.map((l) => <option key={l} value={l}>{l}</option>)}</select></Field>
              <Field label="Requires track certificates"><select className={inputCls} value={form.requiresCertsOf} onChange={(e) => set({ requiresCertsOf: e.target.value })}><option value="">— no —</option><option value="ALL">ALL five track certificates</option></select></Field>
              <Field label="Duration (minutes)"><input type="number" className={inputCls} value={form.durationMin} onChange={(e) => set({ durationMin: Number(e.target.value) })} /></Field>
              <Field label="Pass mark (%)"><input type="number" className={inputCls} value={form.passPercent} onChange={(e) => set({ passPercent: Number(e.target.value) })} /></Field>
              <Field label="Max attempts"><input type="number" className={inputCls} value={form.maxAttempts} onChange={(e) => set({ maxAttempts: Number(e.target.value) })} /></Field>
            </div>
            <Field label="Description"><textarea className={textareaCls} rows={2} value={form.description} onChange={(e) => set({ description: e.target.value })} /></Field>

            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-wider text-muted">Questions ({form.questions.length}) · rules: 3–60 questions, points 1–20, ≥ 1 coding and ≥ 1 theory question, total ≥ 3 points to publish</p>
              <div className="flex flex-wrap gap-1.5">
                {['MCQ', 'OUTPUT', 'DEBUG', 'CODING'].map((k) => <button key={k} className={btnGhost} onClick={() => addQ(k)}><Plus className="h-3 w-3" /> {k}</button>)}
              </div>
            </div>

            <div className="max-h-[46vh] space-y-3 overflow-y-auto pr-1">
              {form.questions.length === 0 && <p className="rounded-lg border border-dashed border-white/10 px-3 py-6 text-center text-xs text-muted">No questions yet. Add MCQ, output-prediction, debugging or coding questions.</p>}
              {form.questions.map((q, i) => (
                <div key={i} className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-muted">Q{i + 1}</span>
                    <select className="rounded-md border border-white/15 bg-black/40 px-2 py-1 text-[11px] text-frost" value={q.kind} onChange={(e) => setQ(i, { kind: e.target.value, answer: '', language: e.target.value === 'CODING' ? q.language || 'python' : '' })}>
                      {Object.keys(KIND_LABEL).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
                    </select>
                    <label className="flex items-center gap-1 text-[11px] text-muted">pts <input type="number" className="w-16 rounded-md border border-white/15 bg-black/40 px-2 py-1 text-[11px] text-frost" value={q.points} onChange={(e) => setQ(i, { points: Number(e.target.value) })} /></label>
                    <div className="ml-auto flex gap-1">
                      <button className={btnGhost} onClick={() => moveQ(i, -1)} title="Move up"><ArrowUp className="h-3 w-3" /></button>
                      <button className={btnGhost} onClick={() => moveQ(i, 1)} title="Move down"><ArrowDown className="h-3 w-3" /></button>
                      <button className={btnGhost} onClick={() => delQ(i)} title="Remove question"><Trash2 className="h-3 w-3" /></button>
                    </div>
                  </div>
                  <textarea className={textareaCls} rows={3} placeholder="Question prompt (shown to students)" value={q.prompt} onChange={(e) => setQ(i, { prompt: e.target.value })} />
                  {q.kind === 'MCQ' && (
                    <div className="mt-2 grid gap-2 sm:grid-cols-[2fr_120px]">
                      <Field label="Options (one per line, 2–6)"><textarea className={textareaCls} rows={3} value={q.optionsText} onChange={(e) => setQ(i, { optionsText: e.target.value })} /></Field>
                      <Field label="Correct option # (0-based)"><input type="number" className={inputCls} value={q.answer} onChange={(e) => setQ(i, { answer: e.target.value })} /></Field>
                    </div>
                  )}
                  {(q.kind === 'OUTPUT' || q.kind === 'DEBUG') && (
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      <Field label={q.kind === 'OUTPUT' ? 'Expected output (exact)' : 'Expected corrected fragment'}><textarea className={textareaCls} rows={2} value={q.answer} onChange={(e) => setQ(i, { answer: e.target.value })} /></Field>
                      <Field label="Explanation shown after submission (optional)"><textarea className={textareaCls} rows={2} value={q.explanation} onChange={(e) => setQ(i, { explanation: e.target.value })} /></Field>
                    </div>
                  )}
                  {q.kind === 'CODING' && (
                    <div className="mt-2 grid gap-2 sm:grid-cols-[150px_1fr]">
                      <Field label="Language"><select className={inputCls} value={q.language} onChange={(e) => setQ(i, { language: e.target.value })}>{[...LANGS, 'any'].map((l) => <option key={l} value={l}>{l}</option>)}</select></Field>
                      <Field label="Arena problem slug (judged with its hidden tests)"><input className={inputCls} value={q.arenaProblemSlug} onChange={(e) => setQ(i, { arenaProblemSlug: e.target.value })} placeholder="arena-max-in-array" /></Field>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {errors.length > 0 && (
              <ul className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger">{errors.map((e, i) => <li key={i}>• {e}</li>)}</ul>
            )}
            {msg && <p className="rounded-lg border border-cyan/30 bg-cyan/5 px-3 py-2 text-xs text-cyan">{msg}</p>}

            <div className="flex flex-wrap items-center gap-2">
              <button className={btnPrimary} onClick={save} disabled={busy}><Save className="h-3.5 w-3.5" /> {busy ? 'Saving…' : editingId ? 'Save changes' : 'Create draft'}</button>
              {editingId && (
                <>
                  <button className={btnGhost} onClick={() => action(editingId, 'publish')} disabled={busy}><Eye className="h-3.5 w-3.5" /> Publish</button>
                  <button className={btnGhost} onClick={() => action(editingId, 'unpublish')} disabled={busy}><EyeOff className="h-3.5 w-3.5" /> Unpublish</button>
                  <button className={btnGhost} onClick={() => action(editingId, 'archive')} disabled={busy}><Archive className="h-3.5 w-3.5" /> Archive</button>
                  <button className={btnGhost} onClick={() => action(editingId, 'restore')} disabled={busy}><ArchiveRestore className="h-3.5 w-3.5" /> Restore</button>
                </>
              )}
              <button className={btnGhost + ' ml-auto'} onClick={() => { setForm(null); setErrors([]); }}><X className="h-3.5 w-3.5" /> Close</button>
            </div>
          </div>
        </ModalBox>
      )}
    </div>
  );
}
