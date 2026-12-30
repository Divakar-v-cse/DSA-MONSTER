'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, FolderPlus, Pencil, Plus } from 'lucide-react';
import { adminGet, adminPatch, adminPost } from '@/lib/adminApi';
import { btnGhost, btnPrimary, ErrorBox, Field, inputCls, Loading, Missing, ModalBox, Panel, StatusBadge, textareaCls } from './portalUi';

export function Courses() {
  const [courses, setCourses] = useState<any[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [editMod, setEditMod] = useState<any>(null);
  const [newMod, setNewMod] = useState<any>(null);

  const load = useCallback(() => {
    setError('');
    adminGet('/courses').then(setCourses).catch((e) => setError(e.message || 'Could not load courses.'));
  }, []);
  useEffect(load, [load]);

  const flash = (t: string) => { setMsg(t); setTimeout(() => setMsg(''), 3500); };

  const toggleModule = async (mod: any) => {
    setBusy(true); setError('');
    try {
      const publish = mod.state !== 'PUBLISHED';
      const r = await adminPost(`/modules/${mod.id}/${publish ? 'publish' : 'unpublish'}`);
      flash(publish ? `Published ${r.affected} validated lesson${r.affected === 1 ? '' : 's'} in "${mod.title}".` : `Unpublished "${mod.title}".`);
      load();
    } catch (e: any) { setError(e.message || 'Action failed.'); } finally { setBusy(false); }
  };

  const saveModule = async () => {
    if (!editMod) return;
    setBusy(true); setError('');
    try {
      await adminPatch(`/modules/${editMod.id}`, { title: editMod.title, titleKn: editMod.titleKn, description: editMod.description, icon: editMod.icon });
      setEditMod(null); flash('Module saved.'); load();
    } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };

  const createModule = async () => {
    if (!newMod) return;
    setBusy(true); setError('');
    try {
      await adminPost('/modules', newMod);
      setNewMod(null); flash('Module created.'); load();
    } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };

  if (error && !courses) return <ErrorBox message={error} onRetry={load} />;
  if (!courses) return <Loading label="Loading language tracks…" />;

  return (
    <div className="space-y-4">
      {msg && <div className="rounded-xl border border-lime/30 bg-lime/10 px-4 py-2.5 text-[12.5px] text-lime">{msg}</div>}
      {error && <ErrorBox message={error} />}
      <p className="text-[12.5px] leading-relaxed text-muted">Each language owns its own modules and lessons. Publishing a module publishes every validated lesson inside it; lessons that are still “content coming soon” are never published. A lesson can only be published when all completeness checks pass.</p>

      {courses.map((lang) => (
        <Panel key={lang.id} className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-[20px] font-bold tracking-tight" style={{ color: lang.color || '#EDF5F7' }}>{lang.name}</h2>
              <p className="mt-0.5 text-[12px] text-muted">{lang.moduleCount} modules · {lang.publishedLessons} published of {lang.topicCount} lesson slots · {lang.authoredLessons} authored · {lang.comiSoon ?? lang.comingSoon} coming soon · {lang.completions} student completions</p>
            </div>
            <button className={btnGhost} onClick={() => setNewMod({ languageId: lang.id, title: '', titleKn: '', description: '', icon: 'book' })}><FolderPlus className="h-4 w-4" /> Add module</button>
          </div>

          <div className="space-y-3">
            {lang.modules.map((mod: any) => (
              <div key={mod.id} className="rounded-xl border border-white/[0.07] bg-white/[0.015]">
                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-medium text-frost"><span className="mr-2 font-mono text-[11px] text-muted">M{mod.order}</span>{mod.title}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{mod.publishedCount} published / {mod.authoredCount} validated / {mod.topicCount} slots</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={mod.state === 'PUBLISHED' ? 'PUBLISHED' : mod.state === 'UNPUBLISHED' ? 'NOT_VALIDATED' : mod.state === 'PARTIAL' ? 'INCOMPLETE' : 'NOT_VALIDATED'} />
                    <button className={btnGhost + ' px-2 py-1 text-[11px]'} onClick={() => setEditMod({ ...mod })}><Pencil className="h-3.5 w-3.5" /> Edit</button>
                    <button className={btnGhost + ' px-2 py-1 text-[11px]'} disabled={busy} onClick={() => toggleModule(mod)}>{mod.state === 'PUBLISHED' ? <><EyeOff className="h-3.5 w-3.5" /> Unpublish</> : <><Eye className="h-3.5 w-3.5" /> Publish validated</>}</button>
                    <Link href={`/admin/topics?new=${encodeURIComponent(mod.id)}`} className={btnGhost + ' px-2 py-1 text-[11px]'}><Plus className="h-3.5 w-3.5" /> Lesson</Link>
                  </div>
                </div>
                {mod.topics.length > 0 && (
                  <div className="overflow-x-auto border-t border-white/[0.05]">
                    <table className="w-full min-w-[640px] text-left text-[12px]">
                      <thead className="font-mono text-[9.5px] uppercase tracking-wider text-muted"><tr><th className="px-3.5 py-1.5">Lesson</th><th className="px-2 py-1.5">State</th><th className="px-2 py-1.5">Missing</th><th className="px-2 py-1.5 text-right">Open</th></tr></thead>
                      <tbody>
                        {mod.topics.map((t: any) => (
                          <tr key={t.id} className="border-t border-white/[0.04]">
                            <td className="px-3.5 py-1.5"><span className="text-frost/90">{t.title}</span> <span className="font-mono text-[10px] text-muted">· {t.slug}</span></td>
                            <td className="px-2 py-1.5"><StatusBadge status={t.status} /></td>
                            <td className="px-2 py-1.5"><Missing items={t.missing.slice(0, 3)} /></td>
                            <td className="px-2 py-1.5 text-right"><Link href={`/admin/topics?topic=${encodeURIComponent(t.id)}`} className="text-[11.5px] text-cyan hover:underline">Edit lesson →</Link></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
            {lang.modules.length === 0 && <p className="text-[12.5px] text-muted">No modules yet.</p>}
          </div>
        </Panel>
      ))}

      <ModalBox open={!!editMod} title="Edit module" onClose={() => setEditMod(null)}>
        {editMod && (
          <div className="space-y-3">
            <Field label="Title"><input className={inputCls} value={editMod.title} onChange={(e) => setEditMod({ ...editMod, title: e.target.value })} /></Field>
            <Field label="Title (Kannada)"><input className={inputCls} value={editMod.titleKn} onChange={(e) => setEditMod({ ...editMod, titleKn: e.target.value })} /></Field>
            <Field label="Description"><textarea className={textareaCls} value={editMod.description} onChange={(e) => setEditMod({ ...editMod, description: e.target.value })} /></Field>
            <Field label="Icon key"><input className={inputCls} value={editMod.icon} onChange={(e) => setEditMod({ ...editMod, icon: e.target.value })} /></Field>
            <div className="flex justify-end gap-2"><button className={btnGhost} onClick={() => setEditMod(null)}>Cancel</button><button className={btnPrimary} disabled={busy} onClick={saveModule}>Save module</button></div>
          </div>
        )}
      </ModalBox>

      <ModalBox open={!!newMod} title="Create module" onClose={() => setNewMod(null)}>
        {newMod && (
          <div className="space-y-3">
            <Field label="Title"><input className={inputCls} value={newMod.title} onChange={(e) => setNewMod({ ...newMod, title: e.target.value })} placeholder="e.g. Functions and Scope" /></Field>
            <Field label="Title (Kannada)"><input className={inputCls} value={newMod.titleKn} onChange={(e) => setNewMod({ ...newMod, titleKn: e.target.value })} /></Field>
            <Field label="Description"><textarea className={textareaCls} value={newMod.description} onChange={(e) => setNewMod({ ...newMod, description: e.target.value })} /></Field>
            <div className="flex justify-end gap-2"><button className={btnGhost} onClick={() => setNewMod(null)}>Cancel</button><button className={btnPrimary} disabled={busy} onClick={createModule}>Create module</button></div>
          </div>
        )}
      </ModalBox>
    </div>
  );
}
