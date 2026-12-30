'use client';

import { useCallback, useEffect, useState } from 'react';
import { Eye, EyeOff, Plus, Save, Search, Send, Trash2 } from 'lucide-react';
import { adminGet, adminPatch, adminPost } from '@/lib/adminApi';
import { btnGhost, btnPrimary, ErrorBox, Field, inputCls, Loading, Missing, ModalBox, Pager, Panel, StatusBadge, textareaCls } from './portalUi';

const langs = ['python', 'javascript', 'cpp', 'c', 'java'] as const;

function toForm(p: any) {
  return {
    title: p.title || '', titleKn: p.titleKn || '', level: p.level ?? 1, difficulty: p.difficulty || 'EASY', tags: ((p.tags || []) as string[]).join(', '),
    visualizer: p.visualizer || 'none', timeLimitMs: p.timeLimitMs ?? 3000, order: p.order ?? 1,
    statement: p.statement || '', constraints: p.constraints || '',
    examplesText: JSON.stringify(p.examples || [], null, 1),
    hintsText: (p.hints || []).join('\n'),
    starters: Object.fromEntries(langs.map((l) => [l, p.starterCode?.[l] || ''])),
    tests: (p.tests || []).map((t: any) => ({ input: t.input, expectedOutput: t.expectedOutput, isSample: !!t.isSample })),
    explanation: p.explanation || '', complexity: p.complexity || '',
  };
}

export function Problems() {
  const [q, setQ] = useState('');
  const [level, setLevel] = useState('');
  const [published, setPublished] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any>(null);
  const [options, setOptions] = useState<any>({ visualizers: ['none'], difficulties: ['BEGINNER', 'EASY', 'MEDIUM', 'HARD', 'EXPERT'] });
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(null);
  const [preview, setPreview] = useState<any>(null);
  const [creating, setCreating] = useState<any>(null);

  const load = useCallback(() => {
    setError('');
    adminGet(`/problems?q=${encodeURIComponent(q)}&level=${level}&published=${published}&page=${page}`).then(setData).catch((e) => setError(e.message || 'Could not load problems.'));
  }, [q, level, published, page]);
  useEffect(load, [load]);
  useEffect(() => { adminGet('/problems/meta/options').then(setOptions).catch(() => undefined); }, []);

  const flash = (t: string) => { setMsg(t); setTimeout(() => setMsg(''), 4000); };

  const open = async (id: string) => {
    setError(''); setMsg('');
    try { const p = await adminGet(`/problems/${id}`); setEditing(p); setForm(toForm(p)); } catch (e: any) { setError(e.message); }
  };

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));
  const setStarter = (l: string, v: string) => setForm((f: any) => ({ ...f, starters: { ...f.starters, [l]: v } }));
  const setTest = (i: number, patch: any) => setForm((f: any) => ({ ...f, tests: f.tests.map((t: any, j: number) => (j === i ? { ...t, ...patch } : t)) }));
  const addTest = (isSample: boolean) => setForm((f: any) => ({ ...f, tests: [...f.tests, { input: '', expectedOutput: '', isSample }] }));
  const removeTest = (i: number) => setForm((f: any) => ({ ...f, tests: f.tests.filter((_: any, j: number) => j !== i) }));

  const buildBody = (publish?: boolean) => {
    let examples;
    try { examples = JSON.parse(form.examplesText || '[]'); } catch { throw new Error('Examples must be valid JSON.'); }
    const body: any = {
      title: form.title, titleKn: form.titleKn, level: Number(form.level), difficulty: form.difficulty,
      tags: form.tags.split(',').map((t: string) => t.trim()).filter(Boolean),
      visualizer: form.visualizer, timeLimitMs: Number(form.timeLimitMs), order: Number(form.order),
      statement: form.statement, constraints: form.constraints, examples,
      hints: form.hintsText.split('\n').map((h: string) => h.trim()).filter(Boolean),
      starterCode: form.starters, tests: form.tests, explanation: form.explanation, complexity: form.complexity,
    };
    return { body, publish };
  };

  const save = async (publish?: boolean) => {
    if (!editing) return;
    setBusy(true); setError(''); setMsg('');
    try {
      let built;
      try { built = buildBody(publish); } catch (e: any) { setError(e.message); setBusy(false); return; }
      await adminPatch(`/problems/${editing.id}`, built.body);
      if (publish === true) await adminPost(`/problems/${editing.id}/publish`);
      const p = await adminGet(`/problems/${editing.id}`);
      setEditing(p); setForm(toForm(p));
      flash(publish ? 'Problem saved and published.' : 'Problem saved.');
      load();
    } catch (e: any) {
      setError(e.message || 'Could not save the problem.');
      try { const p = await adminGet(`/problems/${editing.id}`); setEditing(p); } catch { /* ignore */ }
    } finally { setBusy(false); }
  };

  const toggle = async (pub: boolean) => {
    if (!editing) return;
    setBusy(true); setError('');
    try {
      await adminPost(`/problems/${editing.id}/${pub ? 'publish' : 'unpublish'}`);
      const p = await adminGet(`/problems/${editing.id}`);
      setEditing(p); setForm(toForm(p));
      flash(pub ? 'Problem published.' : 'Problem unpublished.');
      load();
    } catch (e: any) { setError(e.message || 'Action failed.'); } finally { setBusy(false); }
  };

  const previewAsStudent = async () => {
    try { setPreview(await adminGet(`/problems/${editing.id}/preview`)); } catch (e: any) { setError(e.message); }
  };

  const create = async () => {
    setBusy(true); setError('');
    try {
      const p = await adminPost('/problems', { slug: creating.slug, title: creating.title, level: Number(creating.level), difficulty: creating.difficulty, tags: [], statement: '', constraints: '', examples: [], hints: [], starterCode: {}, tests: [] });
      setCreating(null); flash('Draft problem created. Complete the content and publish.');
      load(); open(p.id);
    } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };

  if (editing && form) {
    const comp = editing.completeness;
    const toolTip = (e: any) => e.message;
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <button className="mb-1 font-mono text-[11px] text-cyan hover:underline" onClick={() => { setEditing(null); setForm(null); setError(''); }}>← Back to problems</button>
            <h2 className="truncate font-display text-[20px] font-bold tracking-tight">{editing.title}</h2>
            <p className="font-mono text-[10.5px] text-muted">{editing.slug} · level {editing.level} · {editing.difficulty} · {comp.sampleCount} sample / {comp.hiddenCount} hidden</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={comp.status} />
            <button className={btnGhost} onClick={previewAsStudent}><Eye className="h-4 w-4" /> Preview as student</button>
            <button className={btnGhost} disabled={busy} onClick={() => save()}><Save className="h-4 w-4" /> Save</button>
            {editing.published
              ? <button className={btnGhost} disabled={busy} onClick={() => toggle(false)}><EyeOff className="h-4 w-4" /> Unpublish</button>
              : <button className={btnPrimary} disabled={busy} onClick={() => save(true)}><Send className="h-4 w-4" /> Save & publish</button>}
          </div>
        </div>
        {msg && <div className="rounded-xl border border-lime/30 bg-lime/10 px-4 py-2.5 text-[12.5px] text-lime">{msg}</div>}
        {error && <ErrorBox message={error} />}
        {!editing.published && comp.missing.length > 0 && (
          <div className="rounded-xl border border-amber/30 bg-amber/10 px-4 py-3 text-[12.5px] text-amber"><p className="font-medium">Publishing is blocked until these are fixed:</p><div className="mt-1.5"><Missing items={comp.missing} /></div></div>
        )}

        <div className="grid gap-4 xl:grid-cols-2">
          <Panel title="Problem settings" className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Title (English)"><input className={inputCls} value={form.title} onChange={(e) => set('title', e.target.value)} /></Field>
              <Field label="Title (Kannada)"><input className={inputCls} value={form.titleKn} onChange={(e) => set('titleKn', e.target.value)} /></Field>
              <Field label="Level"><select className={inputCls} value={form.level} onChange={(e) => set('level', e.target.value)}>{[1, 2, 3, 4, 5].map((l) => <option key={l} value={l}>Level {l}</option>)}</select></Field>
              <Field label="Difficulty"><select className={inputCls} value={form.difficulty} onChange={(e) => set('difficulty', e.target.value)}>{options.difficulties.map((d: string) => <option key={d} value={d}>{d}</option>)}</select></Field>
              <Field label="Visualizer"><select className={inputCls} value={form.visualizer} onChange={(e) => set('visualizer', e.target.value)}>{options.visualizers.map((v: string) => <option key={v} value={v}>{v}</option>)}</select></Field>
              <Field label="Time limit (ms)"><input className={inputCls} type="number" value={form.timeLimitMs} onChange={(e) => set('timeLimitMs', e.target.value)} /></Field>
            </div>
            <Field label="Topic tags" hint="comma separated, e.g. arrays, two pointers, hashing"><input className={inputCls} value={form.tags} onChange={(e) => set('tags', e.target.value)} /></Field>
            <Field label="Complexity note"><input className={inputCls} value={form.complexity} onChange={(e) => set('complexity', e.target.value)} placeholder="Time O(n) · Space O(1)" /></Field>
          </Panel>

          <Panel title="Statement, constraints & explanation" className="space-y-3">
            <Field label="Statement"><textarea className={textareaCls + ' min-h-[130px]'} value={form.statement} onChange={(e) => set('statement', e.target.value)} /></Field>
            <Field label="Constraints"><textarea className={textareaCls} value={form.constraints} onChange={(e) => set('constraints', e.target.value)} /></Field>
            <Field label="Learning explanation"><textarea className={textareaCls} value={form.explanation} onChange={(e) => set('explanation', e.target.value)} /></Field>
            <Field label="Examples (JSON array of {input, output, explanation?})"><textarea className={textareaCls + ' min-h-[120px]'} value={form.examplesText} onChange={(e) => set('examplesText', e.target.value)} /></Field>
            <Field label="Hints (one per line, at least 3)"><textarea className={textareaCls} value={form.hintsText} onChange={(e) => set('hintsText', e.target.value)} /></Field>
          </Panel>
        </div>

        <Panel title="Test cases" subtitle="Public (sample) tests are shown to students. Hidden tests are stored on the server and only their pass/fail is ever revealed." action={<div className="flex gap-1.5"><button className={btnGhost + ' px-2 py-1 text-[11px]'} onClick={() => addTest(true)}><Plus className="h-3.5 w-3.5" /> Sample</button><button className={btnGhost + ' px-2 py-1 text-[11px]'} onClick={() => addTest(false)}><Plus className="h-3.5 w-3.5" /> Hidden</button></div>}>
          <div className="space-y-2">
            {form.tests.map((t: any, i: number) => (
              <div key={i} className="grid gap-2 rounded-xl border border-white/[0.07] bg-white/[0.015] p-2.5 md:grid-cols-[110px_1fr_1fr_36px]">
                <label className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-muted">
                  <input type="checkbox" checked={t.isSample} onChange={(e) => setTest(i, { isSample: e.target.checked })} /> {t.isSample ? 'sample' : 'hidden'}
                </label>
                <textarea className={textareaCls + ' min-h-[54px]'} placeholder="input" value={t.input} onChange={(e) => setTest(i, { input: e.target.value })} />
                <textarea className={textareaCls + ' min-h-[54px]'} placeholder="expected output" value={t.expectedOutput} onChange={(e) => setTest(i, { expectedOutput: e.target.value })} />
                <button className="self-start rounded-md p-1.5 text-muted hover:bg-danger/10 hover:text-[#ff9caf]" onClick={() => removeTest(i)} aria-label="Remove test"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
            {form.tests.length === 0 && <p className="text-[12px] text-muted">No test cases yet. Add at least one sample and one hidden test.</p>}
          </div>
        </Panel>

        <Panel title="Starter code for five languages" subtitle="Shown in the editor when a student opens the problem.">
          <div className="grid gap-3 lg:grid-cols-2">
            {langs.map((l) => (
              <Field key={l} label={l}>
                <textarea className={textareaCls + ' min-h-[110px]'} value={form.starters[l]} onChange={(e) => setStarter(l, e.target.value)} spellCheck={false} />
              </Field>
            ))}
          </div>
        </Panel>

        <ModalBox open={!!preview} title="Student preview" onClose={() => setPreview(null)} wide>
          {preview && (
            <div className="space-y-3 text-[13px]">
              <p className="rounded-lg border border-cyan/25 bg-cyan/10 px-3 py-2 text-[12px] text-cyan">{preview.previewNote}</p>
              <h4 className="font-display text-[18px] font-bold">{preview.title} <span className="font-mono text-[11px] text-muted">L{preview.level} · {preview.difficulty}</span></h4>
              <pre className="whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-frost/90">{preview.statement}</pre>
              <div className="flex flex-wrap gap-1.5">{(preview.tags || []).map((t: string) => <span key={t} className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-muted">{t}</span>)}</div>
              <div><p className="font-mono text-[10px] uppercase tracking-widest text-cyan">Sample tests in payload ({preview.sampleTests.length} of {preview.testsCount} stored)</p>
                {preview.sampleTests.map((s: any, i: number) => <div key={i} className="mt-1.5 grid gap-2 md:grid-cols-2"><pre className="rounded-lg bg-black/40 p-2 font-mono text-[11.5px] text-lime">{s.input}</pre><pre className="rounded-lg bg-black/40 p-2 font-mono text-[11.5px] text-cyan">{s.output}</pre></div>)}
              </div>
              <p className="font-mono text-[11px] text-muted">hidden expected outputs in payload: {JSON.stringify(preview).includes('"expectedOutput"') ? 'YES' : 'NO'} · payload keys: {Object.keys(preview).join(', ')}</p>
            </div>
          )}
        </ModalBox>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {msg && <div className="rounded-xl border border-lime/30 bg-lime/10 px-4 py-2.5 text-[12.5px] text-lime">{msg}</div>}
      {error && <ErrorBox message={error} onRetry={load} />}
      <Panel>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input className={inputCls + ' pl-8'} placeholder="Search title or slug" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          </div>
          <select className={inputCls + ' w-auto'} value={level} onChange={(e) => { setLevel(e.target.value); setPage(1); }}><option value="">All levels</option>{[1, 2, 3, 4, 5].map((l) => <option key={l} value={l}>Level {l}</option>)}</select>
          <select className={inputCls + ' w-auto'} value={published} onChange={(e) => { setPublished(e.target.value); setPage(1); }}><option value="">All</option><option value="true">Published</option><option value="false">Unpublished</option></select>
          <button className={btnPrimary} onClick={() => setCreating({ slug: '', title: '', level: 1, difficulty: 'EASY' })}><Plus className="h-4 w-4" /> New problem</button>
        </div>
      </Panel>

      {!data ? <Loading /> : (
        <Panel className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-[12.5px]">
              <thead className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-wider text-muted"><tr><th className="px-4 py-3">Problem</th><th className="px-3 py-3">Level</th><th className="px-3 py-3">Difficulty</th><th className="px-3 py-3">Visualizer</th><th className="px-3 py-3">Tests</th><th className="px-3 py-3">State</th><th className="px-3 py-3">Missing</th><th className="px-3 py-3 text-right">Edit</th></tr></thead>
              <tbody>
                {data.problems.map((p: any) => (
                  <tr key={p.id} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02]">
                    <td className="px-4 py-2.5"><p className="font-medium text-frost">{p.title}</p><p className="font-mono text-[10.5px] text-muted">{p.slug}</p></td>
                    <td className="px-3 py-2.5 font-mono text-[11.5px] text-muted">L{p.level}</td>
                    <td className="px-3 py-2.5 font-mono text-[10.5px] text-muted">{p.difficulty}</td>
                    <td className="px-3 py-2.5 font-mono text-[10.5px] text-cyan">{p.visualizer}</td>
                    <td className="px-3 py-2.5 font-mono text-[10.5px] text-muted">{p.sampleCount}s / {p.hiddenCount}h</td>
                    <td className="px-3 py-2.5"><StatusBadge status={p.status} /></td>
                    <td className="px-3 py-2.5"><Missing items={p.missing.slice(0, 2)} /></td>
                    <td className="px-3 py-2.5 text-right"><button className="text-[11.5px] text-cyan hover:underline" onClick={() => open(p.id)}>Open editor →</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-3"><Pager page={data.page} pages={data.pages} onPage={setPage} /></div>
        </Panel>
      )}

      <ModalBox open={!!creating} title="Create problem (draft)" onClose={() => setCreating(null)}>
        {creating && (
          <div className="space-y-3">
            <Field label="Slug" hint="must start with arena-, lowercase letters, digits, dashes"><input className={inputCls} value={creating.slug} onChange={(e) => setCreating({ ...creating, slug: e.target.value })} placeholder="arena-l3-my-problem" /></Field>
            <Field label="Title"><input className={inputCls} value={creating.title} onChange={(e) => setCreating({ ...creating, title: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Level"><select className={inputCls} value={creating.level} onChange={(e) => setCreating({ ...creating, level: e.target.value })}>{[1, 2, 3, 4, 5].map((l) => <option key={l} value={l}>Level {l}</option>)}</select></Field>
              <Field label="Difficulty"><select className={inputCls} value={creating.difficulty} onChange={(e) => setCreating({ ...creating, difficulty: e.target.value })}>{options.difficulties.map((d: string) => <option key={d} value={d}>{d}</option>)}</select></Field>
            </div>
            <div className="flex justify-end gap-2"><button className={btnGhost} onClick={() => setCreating(null)}>Cancel</button><button className={btnPrimary} disabled={busy} onClick={create}>Create draft</button></div>
          </div>
        )}
      </ModalBox>
    </div>
  );
}
