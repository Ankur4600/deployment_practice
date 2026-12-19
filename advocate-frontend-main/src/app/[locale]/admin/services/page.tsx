'use client';

import { useState, type FormEvent } from 'react';
import { createArea, deleteArea, listAreas, updateArea, type AreaInput } from '@/services/admin';
import type { PracticeAreaDto } from '@/types/api';
import { Async, Card, Check, ImageField, LocField, SaveBar, TextField, slugify, useLoad, useSaver } from '@/components/admin/kit';
import { iconOptions, PracticeIcon } from '@/components/ui/practice-icon';
import { Button } from '@/components/ui/button';
import { inputCls } from '@/components/forms/field';

const empty: AreaInput = { slug: '', icon: 'scale', imageUrl: '', titleEn: '', titleHi: '', summaryEn: '', summaryHi: '', bodyEn: '', bodyHi: '', sortOrder: 0, isPublished: true };
const toForm = (a: PracticeAreaDto): AreaInput => ({ slug: a.slug, icon: a.icon, imageUrl: a.imageUrl ?? '', titleEn: a.title.en, titleHi: a.title.hi, summaryEn: a.summary.en, summaryHi: a.summary.hi, bodyEn: a.body.en, bodyHi: a.body.hi, sortOrder: a.sortOrder, isPublished: a.isPublished });

function Editor({ id, initial, onDone }: { id: string | null; initial: AreaInput; onDone: () => void }) {
  const [f, setF] = useState(initial); const saver = useSaver();
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await saver.run(() => (id ? updateArea(id, { ...f, slug: undefined } as Partial<AreaInput>) : createArea({ ...f, slug: f.slug || slugify(f.titleEn) })));
    if (ok) onDone();
  };
  return (
    <form onSubmit={submit}><Card title={id ? 'Edit service' : 'New service'}>
      <ImageField label="Picture (optional)" value={f.imageUrl} onChange={(imageUrl) => setF({ ...f, imageUrl })} />
      <LocField label="Title" value={{ en: f.titleEn, hi: f.titleHi }} onChange={(v) => setF({ ...f, titleEn: v.en, titleHi: v.hi })} />
      <LocField label="Short description" value={{ en: f.summaryEn, hi: f.summaryHi }} onChange={(v) => setF({ ...f, summaryEn: v.en, summaryHi: v.hi })} rows={2} />
      <LocField label="Full details (blank line between paragraphs)" value={{ en: f.bodyEn, hi: f.bodyHi }} onChange={(v) => setF({ ...f, bodyEn: v.en, bodyHi: v.hi })} rows={6} />
      <div className="grid gap-4 md:grid-cols-3">
        {!id && <TextField label="Web address name (optional)" hint="Letters, numbers and dashes. Auto-made from the English title if left empty." value={f.slug} onChange={(slug) => setF({ ...f, slug: slugify(slug) })} />}
        <div><label htmlFor="icon" className="mb-2 block text-sm font-medium">Icon</label>
          <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold-soft text-gold"><PracticeIcon name={f.icon} className="h-5 w-5" /></span>
            <select id="icon" value={f.icon} onChange={(e) => setF({ ...f, icon: e.target.value })} className={inputCls}>{Object.keys(iconOptions).map((k) => <option key={k}>{k}</option>)}</select></div></div>
        <TextField label="Order (small number shows first)" type="number" value={String(f.sortOrder)} onChange={(v) => setF({ ...f, sortOrder: Number(v) || 0 })} />
      </div>
      <Check label="Show on website" checked={f.isPublished} onChange={(isPublished) => setF({ ...f, isPublished })} />
      <div className="flex flex-wrap items-center gap-3"><SaveBar state={saver.state} /><Button type="button" variant="ghost" onClick={onDone}>Cancel</Button></div>
    </Card></form>
  );
}

export default function ServicesAdmin() {
  const { data, error, loading, reload } = useLoad(listAreas);
  const [edit, setEdit] = useState<{ id: string | null; form: AreaInput } | null>(null);
  const [msg, setMsg] = useState('');
  const remove = async (a: PracticeAreaDto) => {
    if (!window.confirm(`Delete "${a.title.en}"? This cannot be undone.`)) return;
    try { await deleteArea(a.id); setMsg(''); reload(); } catch (e) { setMsg(e instanceof Error ? e.message : 'Delete failed'); }
  };
  if (edit) return <Editor key={edit.id ?? 'new'} id={edit.id} initial={edit.form} onDone={() => { setEdit(null); reload(); }} />;
  return (
    <div><div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-[clamp(1.5rem,1.2rem+1.5vw,2.25rem)]">Services</h1><Button onClick={() => setEdit({ id: null, form: empty })}>Add service</Button></div><div className="gold-rule mt-3" />
      {msg && <p role="alert" className="mt-4 text-sm text-[#e08a7a]">{msg}</p>}
      <div className="mt-6"><Async loading={loading} error={error} onRetry={reload}>
        {data?.length === 0 && <p className="card p-8 text-center text-muted">No services yet. Click “Add service”.</p>}
        <ul className="space-y-3">{data?.map((a) => (
          <li key={a.id} className="card flex flex-wrap items-center gap-4 p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-soft text-gold"><PracticeIcon name={a.icon} className="h-5 w-5" /></span>
            <div className="min-w-0 flex-1"><p className="truncate font-medium">{a.title.en}</p><p className="truncate text-sm text-muted">{a.title.hi}{!a.isPublished && ' · hidden'}</p></div>
            <Button variant="outline" onClick={() => setEdit({ id: a.id, form: toForm(a) })}>Edit</Button><Button variant="ghost" onClick={() => void remove(a)}>Delete</Button>
          </li>))}</ul>
      </Async></div>
    </div>
  );
}

