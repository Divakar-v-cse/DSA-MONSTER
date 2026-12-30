'use client';

import { useCallback, useEffect, useState } from 'react';
import { Eye, EyeOff, Plus, Save, Search, Send } from 'lucide-react';
import { adminGet, adminPatch, adminPost } from '@/lib/adminApi';
import { btnGhost, btnPrimary, ErrorBox, Field, inputCls, Loading, Missing, ModalBox, Pager, Panel, StatusBadge, textareaCls } from './portalUi';

const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);
const joinPairs = (arr: any[], a: string, b: string) => (arr || []).map((x) => `${x?.[a] ?? ''} | ${x?.[b] ?? ''}`).join('\n');

function topicToForm(t: any) {
  const c = t.content || {};
  return {
    title: t.title || '', titleKn: t.titleKn || '', summary: t.summary || '', summaryKn: t.summaryKn || '',
    minutes: t.minutes ?? 15, xpReward: t.xpReward ?? 100,
    cEn: { what: c?.concept?.en?.what || '', why: c?.concept?.en?.why || '', real: c?.concept?.en?.real || '', how: c?.concept?.en?.how || '', rules: (c?.concept?.en?.rules || []).join('\n'), mistakes: (c?.concept?.en?.mistakes || []).join('\n') },
    cKn: { what: c?.concept?.kn?.what || '', why: c?.concept?.kn?.why || '', real: c?.concept?.kn?.real || '', how: c?.concept?.kn?.how || '', rules: (c?.concept?.kn?.rules || []).join('\n'), mistakes: (c?.concept?.kn?.mistakes || []).join('\n') },
    visual: { type: c?.visual?.type || 'steps', title: c?.visual?.title || '', titleKn: c?.visual?.titleKn || '', stepsText: (c?.visual?.steps || []).map((s: any) => [s.label || '', s.detail || '', s.labelKn || '', s.detailKn || ''].join(' | ')).join('\n') },
    code: { syntax: c?.code?.syntax || '', code: c?.code?.code || '', stdin: c?.code?.stdin || '', output: c?.code?.output || '' },
    teacher: { problemEn: c?.teacher?.problem?.en || '', problemKn: c?.teacher?.problem?.kn || '', inputExample: c?.teacher?.inputExample || '', outputExample: c?.teacher?.outputExample || '', code: c?.teacher?.code || '', stdin: c?.teacher?.stdin || '', expected: c?.teacher?.expected || '' },
    passPercent: c?.mastery?.passPercent ?? 70,
    questionsText: JSON.stringify(c?.mastery?.questions || [], null, 1),
    exercisesText: JSON.stringify(c?.exercises || [], null, 1),
    flowchart: (c?.flowchart?.steps || []).map((s: any) => `${s.from || ''} -> ${s.to || ''} | ${s.label || ''}`).join('\n'),
    resources: (c?.resources || []).map((r: any) => `${r.title || ''} | ${r.url || ''}`).join('\n'),
  };
}

function formToContent(f: any, original: any) {
  const content: any = JSON.parse(JSON.stringify(original || {}));
  const conceptSection = (c: any) => ({ what: c.what.trim(), why: c.why.trim(), real: c.real.trim(), how: c.how.trim(), rules: lines(c.rules), mistakes: lines(c.mistakes) });
  content.concept = { ...(content.concept || {}), en: conceptSection(f.cEn), kn: conceptSection(f.cKn) };
  content.visual = {
    ...(content.visual || {}), type: f.visual.type || 'steps', title: f.visual.title, titleKn: f.visual.titleKn,
    steps: lines(f.visual.stepsText).map((line) => { const [label = '', detail = '', labelKn = '', detailKn = ''] = line.split('|').map((x) => x.trim()); return { label, detail, labelKn, detailKn }; }),
  };
  content.code = { ...(content.code || {}), syntax: f.code.syntax, code: f.code.code, stdin: f.code.stdin, output: f.code.output };
  content.teacher = { ...(content.teacher || {}), problem: { en: f.teacher.problemEn, kn: f.teacher.problemKn }, inputExample: f.teacher.inputExample, outputExample: f.teacher.outputExample, code: f.teacher.code, stdin: f.teacher.stdin, expected: f.teacher.expected };
  let questions: any[];
  let exercises: any[];
  try { questions = JSON.parse(f.questionsText || '[]'); } catch { throw new Error('Mastery questions are not valid JSON.'); }
  try { exercises = JSON.parse(f.exercisesText || '[]'); } catch { throw new Error('Practice exercises are not valid JSON.'); }
  if (!Array.isArray(questions) || !Array.isArray(exercises)) throw new Error('Mastery questions and exercises must be JSON arrays.');
  content.mastery = { ...(content.mastery || {}), passPercent: Number(f.passPercent) || 70, questions };
  content.exercises = exercises;
  const flow = lines(f.flowchart).map((line) => { const [edge = '', label = ''] = line.split('|').map((x) => x.trim()); const [from = '', to = ''] = edge.split('->').map((x) => x.trim()); return { from, to, label }; }).filter((s) => s.from || s.to);
  if (flow.length) content.flowchart = { title: content.flowchart?.title || 'Flowchart', steps: flow }; else delete content.flowchart;
  const res = lines(f.resources).map((line) => { const [title = '', url = ''] = line.split('|').map((x) => x.trim()); return { title, url }; }).filter((r) => r.title && /^https?:\/\//.test(r.url));
  if (res.length) content.resources = res; else delete content.resources;
  return content;
}

export function Lessons() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const [editing, setEditing] = useState<any>(null); // topic detail
  const [form, setForm] = useState<any>(null);
  const [preview, setPreview] = useState<any>(null);
  const [newTopic, setNewTopic] = useState<any>({ moduleId: '', slug: '', title: '', titleKn: '', summary: '', summaryKn: '' });

  const load = useCallback(() => {
    setError('');
    adminGet(`/topics?q=${encodeURIComponent(q)}&status=${status}`).then(setData).catch((e) => setError(e.message || 'Could not load lessons.'));
  }, [q, status]);
  useEffect(load, [load]);
  useEffect(() => { adminGet('/courses').then(setCourses).catch(() => undefined); }, []);

  const openTopic = async (id: string) => {
    setMsg(''); setError('');
    try {
      const t = await adminGet(`/topics/${id}`);
      setEditing(t); setForm(topicToForm(t));
    } catch (e: any) { setError(e.message); }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('topic');
    const newIn = params.get('new');
    if (id) openTopic(id);
    if (newIn) setNewTopic((n: any) => ({ ...n, moduleId: newIn }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flash = (t: string) => { setMsg(t); setTimeout(() => setMsg(''), 4000); };
  const set = (path: string, value: any) => setForm((f: any) => { const next = { ...f }; const keys = path.split('.'); let cur = next; for (let i = 0; i < keys.length - 1; i++) cur = (cur[keys[i]] = { ...cur[keys[i]] }); cur[keys[keys.length - 1]] = value; return next; });

  const save = async (publish?: boolean) => {
    if (!editing) return;
    setBusy(true); setError(''); setMsg('');
    try {
      let content;
      try { content = formToContent(form, editing.content); } catch (e: any) { setError(e.message); setBusy(false); return; }
      const body: any = { title: form.title, titleKn: form.titleKn, summary: form.summary, summaryKn: form.summaryKn, minutes: Number(form.minutes), xpReward: Number(form.xpReward), content };
      if (publish === true) body.published = true;
      if (publish === false) body.published = false;
      const updated = await adminPatch(`/topics/${editing.id}`, body);
      setEditing(updated); setForm(topicToForm(updated));
      flash(publish === true ? 'Lesson saved and published.' : publish === false ? 'Lesson unpublished.' : 'Lesson saved.');
      load();
    } catch (e: any) {
      setError(e.message || 'Could not save the lesson.');
      if (e.payload?.missing?.length) setError(`${e.message}`);
    } finally { setBusy(false); }
  };

  const togglePublish = async (publish: boolean) => {
    if (!editing) return;
    setBusy(true); setError('');
    try {
      await adminPost(`/topics/${editing.id}/${publish ? 'publish' : 'unpublish'}`);
      const t = await adminGet(`/topics/${editing.id}`);
      setEditing(t); setForm(topicToForm(t));
      flash(publish ? 'Lesson published.' : 'Lesson unpublished.');
      load();
    } catch (e: any) { setError(e.message || 'Action failed.'); } finally { setBusy(false); }
  };

  const openPreview = async () => {
    try { setPreview(await adminGet(`/topics/${editing.id}/preview`)); } catch (e: any) { setError(e.message); }
  };

  const createTopic = async () => {
    setBusy(true); setError('');
    try {
      const t = await adminPost('/topics', newTopic);
      setNewTopic({ moduleId: '', slug: '', title: '', titleKn: '', summary: '', summaryKn: '' });
      flash('Lesson created as a draft. Fill in the content, then publish.');
      load(); openTopic(t.id);
    } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };

  // ---------------------------------------------------------------- editor view
  if (editing && form) {
    const comp = editing.completeness;
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <button className="mb-1 font-mono text-[11px] text-cyan hover:underline" onClick={() => { setEditing(null); setForm(null); }}>← Back to lessons</button>
            <h2 className="truncate font-display text-[20px] font-bold tracking-tight">{editing.title}</h2>
            <p className="font-mono text-[10.5px] text-muted">{editing.language?.key} · {editing.slug} · order {editing.order} · module {editing.module?.title}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={editing.published ? 'PUBLISHED' : comp.status} />
            <button className={btnGhost} onClick={openPreview}><Eye className="h-4 w-4" /> Preview as student</button>
            <button className={btnGhost} disabled={busy} onClick={() => save()}><Save className="h-4 w-4" /> Save draft</button>
            {editing.published
              ? <button className={btnGhost} disabled={busy} onClick={() => togglePublish(false)}><EyeOff className="h-4 w-4" /> Unpublish</button>
              : <button className={btnPrimary} disabled={busy} onClick={() => save(true)}><Send className="h-4 w-4" /> Save & publish</button>}
          </div>
        </div>

        {msg && <div className="rounded-xl border border-lime/30 bg-lime/10 px-4 py-2.5 text-[12.5px] text-lime">{msg}</div>}
        {error && <ErrorBox message={error} />}
        {comp && !comp.authored && (
          <div className="rounded-xl border border-amber/30 bg-amber/10 px-4 py-3 text-[12.5px] text-amber">
            <p className="font-medium">Not ready to publish — the server will refuse to publish until these are fixed:</p>
            <div className="mt-1.5"><Missing items={comp.missing.length ? comp.missing : ['Content is not validated yet']} /></div>
          </div>
        )}

        <div className="grid gap-4 xl:grid-cols-2">
          <Panel title="Lesson basics" className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Title (English)"><input className={inputCls} value={form.title} onChange={(e) => set('title', e.target.value)} /></Field>
              <Field label="Title (Kannada)"><input className={inputCls} value={form.titleKn} onChange={(e) => set('titleKn', e.target.value)} /></Field>
              <Field label="Minutes"><input className={inputCls} type="number" value={form.minutes} onChange={(e) => set('minutes', e.target.value)} /></Field>
              <Field label="XP reward"><input className={inputCls} type="number" value={form.xpReward} onChange={(e) => set('xpReward', e.target.value)} /></Field>
            </div>
            <Field label="Summary (English)"><textarea className={textareaCls} value={form.summary} onChange={(e) => set('summary', e.target.value)} /></Field>
            <Field label="Summary (Kannada)"><textarea className={textareaCls} value={form.summaryKn} onChange={(e) => set('summaryKn', e.target.value)} /></Field>
            <p className="font-mono text-[10.5px] text-muted">Checks: {Object.entries(comp?.flags || {}).map(([k, v]) => <span key={k} className={v ? 'ml-1 text-lime' : 'ml-1 text-amber'}>{k}:{v ? 'ok' : 'missing'}</span>)}</p>
          </Panel>

          <Panel title="Concept explanation — English" subtitle="what / why / real world / how">
            <div className="space-y-2.5">
              <Field label="What is it"><textarea className={textareaCls} value={form.cEn.what} onChange={(e) => set('cEn.what', e.target.value)} /></Field>
              <Field label="Why it matters"><textarea className={textareaCls} value={form.cEn.why} onChange={(e) => set('cEn.why', e.target.value)} /></Field>
              <Field label="Real-world analogy"><textarea className={textareaCls} value={form.cEn.real} onChange={(e) => set('cEn.real', e.target.value)} /></Field>
              <Field label="How it works"><textarea className={textareaCls} value={form.cEn.how} onChange={(e) => set('cEn.how', e.target.value)} /></Field>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Rules (one per line)"><textarea className={textareaCls} value={form.cEn.rules} onChange={(e) => set('cEn.rules', e.target.value)} /></Field>
                <Field label="Common mistakes (one per line)"><textarea className={textareaCls} value={form.cEn.mistakes} onChange={(e) => set('cEn.mistakes', e.target.value)} /></Field>
              </div>
            </div>
          </Panel>

          <Panel title="Concept explanation — Kannada" subtitle="The same four parts in Kannada.">
            <div className="space-y-2.5">
              <Field label="What is it (Kannada)"><textarea className={textareaCls} value={form.cKn.what} onChange={(e) => set('cKn.what', e.target.value)} /></Field>
              <Field label="Why it matters (Kannada)"><textarea className={textareaCls} value={form.cKn.why} onChange={(e) => set('cKn.why', e.target.value)} /></Field>
              <Field label="Real-world analogy (Kannada)"><textarea className={textareaCls} value={form.cKn.real} onChange={(e) => set('cKn.real', e.target.value)} /></Field>
              <Field label="How it works (Kannada)"><textarea className={textareaCls} value={form.cKn.how} onChange={(e) => set('cKn.how', e.target.value)} /></Field>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="Rules (Kannada, one per line)"><textarea className={textareaCls} value={form.cKn.rules} onChange={(e) => set('cKn.rules', e.target.value)} /></Field>
                <Field label="Mistakes (Kannada, one per line)"><textarea className={textareaCls} value={form.cKn.mistakes} onChange={(e) => set('cKn.mistakes', e.target.value)} /></Field>
              </div>
            </div>
          </Panel>

          <Panel title="Code example" subtitle="The runnable example shown in the Code stage.">
            <div className="space-y-2.5">
              <Field label="Syntax line"><input className={inputCls} value={form.code.syntax} onChange={(e) => set('code.syntax', e.target.value)} /></Field>
              <Field label="Code"><textarea className={textareaCls + ' min-h-[160px]'} value={form.code.code} onChange={(e) => set('code.code', e.target.value)} /></Field>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Field label="stdin"><textarea className={textareaCls} value={form.code.stdin} onChange={(e) => set('code.stdin', e.target.value)} /></Field>
                <Field label="Expected output"><textarea className={textareaCls} value={form.code.output} onChange={(e) => set('code.output', e.target.value)} /></Field>
              </div>
            </div>
          </Panel>

          <Panel title="Visual explanation" subtitle="Steps with real values. One per line: label | detail | labelKn | detailKn">
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <Field label="Visual title"><input className={inputCls} value={form.visual.title} onChange={(e) => set('visual.title', e.target.value)} /></Field>
                <Field label="Visual title (Kannada)"><input className={inputCls} value={form.visual.titleKn} onChange={(e) => set('visual.titleKn', e.target.value)} /></Field>
              </div>
              <Field label="Steps"><textarea className={textareaCls + ' min-h-[180px]'} value={form.visual.stepsText} onChange={(e) => set('visual.stepsText', e.target.value)} /></Field>
            </div>
          </Panel>

          <Panel title="Teacher example" subtitle="Worked problem with thinking steps and code.">
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <Field label="Problem (English)"><textarea className={textareaCls} value={form.teacher.problemEn} onChange={(e) => set('teacher.problemEn', e.target.value)} /></Field>
                <Field label="Problem (Kannada)"><textarea className={textareaCls} value={form.teacher.problemKn} onChange={(e) => set('teacher.problemKn', e.target.value)} /></Field>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Field label="Input example"><textarea className={textareaCls} value={form.teacher.inputExample} onChange={(e) => set('teacher.inputExample', e.target.value)} /></Field>
                <Field label="Output example"><textarea className={textareaCls} value={form.teacher.outputExample} onChange={(e) => set('teacher.outputExample', e.target.value)} /></Field>
              </div>
              <Field label="Teacher code"><textarea className={textareaCls + ' min-h-[140px]'} value={form.teacher.code} onChange={(e) => set('teacher.code', e.target.value)} /></Field>
              <div className="grid grid-cols-2 gap-2.5">
                <Field label="stdin"><textarea className={textareaCls} value={form.teacher.stdin} onChange={(e) => set('teacher.stdin', e.target.value)} /></Field>
                <Field label="Expected output"><textarea className={textareaCls} value={form.teacher.expected} onChange={(e) => set('teacher.expected', e.target.value)} /></Field>
              </div>
            </div>
          </Panel>

          <Panel title="Mastery test" subtitle="passPercent + questions array (kind, prompt{en,kn}, options[], answer index, explain{en,kn}, tag).">
            <div className="space-y-2.5">
              <Field label="Pass percent"><input className={inputCls + ' w-28'} type="number" value={form.passPercent} onChange={(e) => set('passPercent', e.target.value)} /></Field>
              <Field label="Questions (JSON)"><textarea className={textareaCls + ' min-h-[220px]'} value={form.questionsText} onChange={(e) => set('questionsText', e.target.value)} /></Field>
            </div>
          </Panel>

          <Panel title="Practice problems & learning resources" subtitle="exercises = 2 guided exercises. Flowchart lines: from -> to | label. Resources: title | https://url">
            <div className="space-y-2.5">
              <Field label="Practice exercises (JSON)"><textarea className={textareaCls + ' min-h-[180px]'} value={form.exercisesText} onChange={(e) => set('exercisesText', e.target.value)} /></Field>
              <Field label="Flowchart steps"><textarea className={textareaCls} value={form.flowchart} onChange={(e) => set('flowchart', e.target.value)} /></Field>
              <Field label="Learning resources"><textarea className={textareaCls} value={form.resources} onChange={(e) => set('resources', e.target.value)} /></Field>
            </div>
          </Panel>
        </div>

        <ModalBox open={!!preview} title="Student preview (sanitized payload)" onClose={() => setPreview(null)} wide>
          {preview && (
            <div className="space-y-4 text-[13px]">
              <p className="rounded-lg border border-cyan/25 bg-cyan/10 px-3 py-2 text-[12px] text-cyan">{preview.previewNote}</p>
              <div>
                <h4 className="font-display text-[17px] font-bold">{preview.title} {preview.titleKn && <span className="text-muted">· {preview.titleKn}</span>}</h4>
                <p className="text-[12px] text-muted">{preview.summary}</p>
              </div>
              {(['en', 'kn'] as const).map((lang) => (
                <div key={lang} className="rounded-xl border border-white/[0.07] p-3">
                  <p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-cyan">concept · {lang}</p>
                  <p><b>What:</b> {preview.content?.concept?.[lang]?.what}</p>
                  <p><b>Why:</b> {preview.content?.concept?.[lang]?.why}</p>
                  <p><b>How:</b> {preview.content?.concept?.[lang]?.how}</p>
                </div>
              ))}
              <div className="rounded-xl border border-white/[0.07] p-3">
                <p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-cyan">visual · {preview.content?.visual?.title}</p>
                <ol className="list-decimal space-y-1 pl-5 text-[12px]">{(preview.content?.visual?.steps || []).map((s: any, i: number) => <li key={i}><b>{s.label}</b> — {s.detail}</li>)}</ol>
              </div>
              <div className="rounded-xl border border-white/[0.07] p-3">
                <p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-cyan">teacher check (answer key removed)</p>
                <pre className="whitespace-pre-wrap font-mono text-[11.5px] text-muted">{JSON.stringify(preview.content?.teacher?.check || null, null, 1)}</pre>
              </div>
              <p className="font-mono text-[11px] text-muted">mastery questions in payload: {preview.content?.mastery?.questions?.length || 0} (prompt + options only) · practice problems: {preview.problems?.length || 0} · flowchart steps: {preview.content?.flowchart?.steps?.length || 0} · resources: {preview.content?.resources?.length || 0}</p>
            </div>
          )}
        </ModalBox>
      </div>
    );
  }

  // ---------------------------------------------------------------- list view
  const modules = courses.flatMap((c: any) => c.modules.map((m: any) => ({ id: m.id, label: `${c.name} · M${m.order} ${m.title}` })));

  return (
    <div className="space-y-4">
      {msg && <div className="rounded-xl border border-lime/30 bg-lime/10 px-4 py-2.5 text-[12.5px] text-lime">{msg}</div>}
      {error && <ErrorBox message={error} onRetry={load} />}
      <Panel>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input className={inputCls + ' pl-8'} placeholder="Search lesson title or slug" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className={inputCls + ' w-auto'} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All states</option><option value="PUBLISHED">Published</option><option value="COMPLETE">Complete (ready)</option><option value="INCOMPLETE">Incomplete</option><option value="NOT_VALIDATED">Not validated</option>
          </select>
          <button className={btnPrimary} onClick={() => setNewTopic((n: any) => ({ ...n, open: true }))}><Plus className="h-4 w-4" /> New lesson</button>
        </div>
      </Panel>

      {!data ? <Loading /> : (
        <Panel className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-[12.5px]">
              <thead className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-wider text-muted"><tr><th className="px-4 py-3">Lesson</th><th className="px-3 py-3">Module</th><th className="px-3 py-3">State</th><th className="px-3 py-3">Missing</th><th className="px-3 py-3">Problems</th><th className="px-3 py-3 text-right">Edit</th></tr></thead>
              <tbody>
                {data.topics.slice((page - 1) * 20, page * 20).map((t: any) => (
                  <tr key={t.id} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02]">
                    <td className="px-4 py-2.5"><p className="font-medium text-frost">{t.title}</p><p className="font-mono text-[10.5px] text-muted">{t.slug}</p></td>
                    <td className="px-3 py-2.5 text-[11.5px] text-muted">{t.moduleTitle}</td>
                    <td className="px-3 py-2.5"><StatusBadge status={t.status} /></td>
                    <td className="px-3 py-2.5"><Missing items={t.missing.slice(0, 2)} /></td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-muted">{t.problems}</td>
                    <td className="px-3 py-2.5 text-right"><button className="text-[11.5px] text-cyan hover:underline" onClick={() => openTopic(t.id)}>Open editor →</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-3"><Pager page={page} pages={Math.max(1, Math.ceil(data.topics.length / 20))} onPage={setPage} /></div>
        </Panel>
      )}

      <ModalBox open={!!newTopic.open} title="Create lesson (draft)" onClose={() => setNewTopic({ moduleId: '', slug: '', title: '', titleKn: '', summary: '', summaryKn: '' })}>
        <div className="space-y-3">
          <Field label="Module"><select className={inputCls} value={newTopic.moduleId} onChange={(e) => setNewTopic({ ...newTopic, moduleId: e.target.value })}><option value="">Choose a module…</option>{modules.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select></Field>
          <Field label="Slug" hint="lowercase letters, digits and dashes, unique inside the language"><input className={inputCls} value={newTopic.slug} onChange={(e) => setNewTopic({ ...newTopic, slug: e.target.value })} placeholder="e.g. python-loops-2" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Title (English)"><input className={inputCls} value={newTopic.title} onChange={(e) => setNewTopic({ ...newTopic, title: e.target.value })} /></Field>
            <Field label="Title (Kannada)"><input className={inputCls} value={newTopic.titleKn} onChange={(e) => setNewTopic({ ...newTopic, titleKn: e.target.value })} /></Field>
          </div>
          <Field label="Summary (English)"><textarea className={textareaCls} value={newTopic.summary} onChange={(e) => setNewTopic({ ...newTopic, summary: e.target.value })} /></Field>
          <div className="flex justify-end gap-2"><button className={btnGhost} onClick={() => setNewTopic({ moduleId: '', slug: '', title: '', titleKn: '', summary: '', summaryKn: '' })}>Cancel</button><button className={btnPrimary} disabled={busy} onClick={createTopic}>Create draft</button></div>
        </div>
      </ModalBox>
    </div>
  );
}
