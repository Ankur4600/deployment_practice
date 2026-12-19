'use client';

import { useState } from 'react';
import { getFileDownloadUrl, listInbox, updateInbox, type InboxKind, type InboxRow, type RequestStatus } from '@/services/admin';
import { Async, useLoad, useSaver } from '@/components/admin/kit';
import { Button } from '@/components/ui/button';
import { friendlyError } from '@/lib/api-client';
import { inputCls } from '@/components/forms/field';

const STATUSES: RequestStatus[] = ['NEW', 'CONTACTED', 'SCHEDULED', 'CLOSED'];
const badge: Record<RequestStatus, string> = { NEW: 'border-gold text-gold', CONTACTED: 'border-line text-ink', SCHEDULED: 'border-line text-ink', CLOSED: 'border-line text-muted' };

function Row({ kind, r, onSaved }: { kind: InboxKind; r: InboxRow; onSaved: () => void }) {
  const [open, setOpen] = useState(false); const [status, setStatus] = useState(r.status); const [notes, setNotes] = useState(r.adminNotes ?? ''); const saver = useSaver(); const [dlErr, setDlErr] = useState('');
  const download = async (id: string) => { setDlErr(''); try { window.location.assign((await getFileDownloadUrl(id)).url); } catch (e) { setDlErr(friendlyError(e)); } };
  const save = async () => { if (await saver.run(() => updateInbox(kind, r.id, { status, adminNotes: notes }))) onSaved(); };
  return (
    <li className="card p-4">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full flex-wrap items-center gap-3 text-left">
        <span className="min-w-0 flex-1"><span className="block truncate font-medium">{r.name}</span><span className="block truncate text-sm text-muted">{r.issue} · {new Date(r.createdAt).toLocaleDateString()}</span></span>
        <span className={`rounded-full border px-3 py-1 text-xs ${badge[r.status]}`}>{r.status}</span>
      </button>
      {open && (
        <div className="mt-4 space-y-4 border-t border-line pt-4 text-sm">
          <p className="whitespace-pre-wrap leading-relaxed text-ink/90">{r.text}</p>
          <p className="text-muted"><a className="hover:text-gold" href={`mailto:${r.email}`}>{r.email}</a>{r.phoneE164 && <> · <a className="hover:text-gold" href={`tel:${r.phoneE164}`}>{r.phoneE164}</a></>}{r.extra && ` · ${r.extra}`}</p>
          {r.files && r.files.length > 0 && <ul className="space-y-2">{r.files.map((f) => <li key={f.id} className="flex items-center gap-3 rounded-lg border border-line bg-bg px-3 py-2"><span className="min-w-0 flex-1 truncate">{f.name}</span><Button variant="outline" className="min-h-11" onClick={() => void download(f.id)}>Download</Button></li>)}</ul>}
          {dlErr && <p role="alert" className="text-[#e08a7a]">{dlErr}</p>}
          <div className="grid gap-3 sm:grid-cols-[12rem_1fr]">
            <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value as RequestStatus)} className={inputCls}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
            <textarea aria-label="Private notes" placeholder="Private notes (never shown to the visitor)" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={`${inputCls} py-3`} />
          </div>
          <div className="flex items-center gap-4"><Button onClick={() => void save()} disabled={saver.state.kind === 'saving'}>Save</Button><p role="status" className={saver.state.kind === 'error' ? 'text-[#e08a7a]' : 'text-gold'}>{saver.state.msg}</p></div>
        </div>)}
    </li>
  );
}

export default function Inbox() {
  const [kind, setKind] = useState<InboxKind>('consultation-requests'); const [status, setStatus] = useState(''); const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useLoad(() => listInbox(kind, { page, status: status || undefined }), [kind, status, page]);
  const tab = (k: InboxKind, label: string) => <button type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setPage(1); }} className={`min-h-11 rounded-full border px-4 text-sm ${kind === k ? 'border-gold bg-gold text-bg' : 'border-line text-muted hover:border-gold'}`}>{label}</button>;
  return (
    <div><h1 className="text-[clamp(1.5rem,1.2rem+1.5vw,2.25rem)]">Inbox</h1><div className="gold-rule mt-3" />
      <div className="mt-6 flex flex-wrap items-center gap-2">{tab('consultation-requests', 'Consultation requests')}{tab('legal-queries', 'Legal queries')}
        <select aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={`${inputCls} ml-auto max-w-[11rem]`}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
      <div className="mt-6"><Async loading={loading} error={error} onRetry={reload}>
        {data?.items.length === 0 && <p className="card p-8 text-center text-muted">Nothing here yet.</p>}
        <ul className="space-y-3">{data?.items.map((r) => <Row key={r.id + r.status} kind={kind} r={r} onSaved={reload} />)}</ul>
        {data && data.totalPages > 1 && <div className="mt-6 flex items-center justify-between"><Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button><span className="text-sm text-muted">Page {page} of {data.totalPages}</span><Button variant="outline" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Next</Button></div>}
      </Async></div>
    </div>
  );
}
