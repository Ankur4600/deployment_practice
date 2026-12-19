'use client';

import { useState, type FormEvent } from 'react';
import { createFaq, deleteFaq, listFaqs, updateFaq, type FaqInput } from '@/services/admin';
import type { FaqItemDto } from '@/types/api';
import { Async, Card, Check, LocField, SaveBar, TextField, useLoad, useSaver } from '@/components/admin/kit';
import { Button } from '@/components/ui/button';

const empty: FaqInput = { questionEn: '', questionHi: '', answerEn: '', answerHi: '', sortOrder: 0, isPublished: true };

function Editor({ id, initial, onDone }: { id: string | null; initial: FaqInput; onDone: () => void }) {
  const [f, setF] = useState(initial); const saver = useSaver();
  const submit = async (e: FormEvent) => { e.preventDefault(); if (await saver.run(() => (id ? updateFaq(id, f) : createFaq(f)))) onDone(); };
  return (
    <form onSubmit={submit}><Card title={id ? 'Edit FAQ' : 'New FAQ'}>
      <LocField label="Question" value={{ en: f.questionEn, hi: f.questionHi }} onChange={(v) => setF({ ...f, questionEn: v.en, questionHi: v.hi })} />
      <LocField label="Answer" value={{ en: f.answerEn, hi: f.answerHi }} onChange={(v) => setF({ ...f, answerEn: v.en, answerHi: v.hi })} rows={4} />
      <div className="max-w-xs"><TextField label="Order (small number shows first)" type="number" value={String(f.sortOrder)} onChange={(v) => setF({ ...f, sortOrder: Number(v) || 0 })} /></div>
      <Check label="Show on website" checked={f.isPublished} onChange={(isPublished) => setF({ ...f, isPublished })} />
      <div className="flex flex-wrap items-center gap-3"><SaveBar state={saver.state} /><Button type="button" variant="ghost" onClick={onDone}>Cancel</Button></div>
    </Card></form>
  );
}

export default function FaqAdmin() {
  const { data, error, loading, reload } = useLoad(listFaqs);
  const [edit, setEdit] = useState<{ id: string | null; form: FaqInput } | null>(null);
  const [msg, setMsg] = useState('');
  const remove = async (f: FaqItemDto) => { if (!window.confirm('Delete this FAQ?')) return; try { await deleteFaq(f.id); setMsg(''); reload(); } catch { setMsg('Delete failed. Please try again.'); } };
  if (edit) return <Editor key={edit.id ?? 'new'} id={edit.id} initial={edit.form} onDone={() => { setEdit(null); reload(); }} />;
  return (
    <div><div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-[clamp(1.5rem,1.2rem+1.5vw,2.25rem)]">FAQs</h1><Button onClick={() => setEdit({ id: null, form: { ...empty, sortOrder: (data?.length ?? 0) } })}>Add FAQ</Button></div><div className="gold-rule mt-3" />
      {msg && <p role="alert" className="mt-4 text-sm text-[#e08a7a]">{msg}</p>}
      <div className="mt-6"><Async loading={loading} error={error} onRetry={reload}>
        {data?.length === 0 && <p className="card p-8 text-center text-muted">No FAQs yet.</p>}
        <ul className="space-y-3">{data?.map((f) => (
          <li key={f.id} className="card flex flex-wrap items-center gap-4 p-4">
            <div className="min-w-0 flex-1"><p className="font-medium">{f.question.en}</p><p className="truncate text-sm text-muted">{f.question.hi}{!f.isPublished && ' · hidden'}</p></div>
            <Button variant="outline" onClick={() => setEdit({ id: f.id, form: { questionEn: f.question.en, questionHi: f.question.hi, answerEn: f.answer.en, answerHi: f.answer.hi, sortOrder: f.sortOrder, isPublished: f.isPublished } })}>Edit</Button>
            <Button variant="ghost" onClick={() => void remove(f)}>Delete</Button>
          </li>))}</ul>
      </Async></div>
    </div>
  );
}
