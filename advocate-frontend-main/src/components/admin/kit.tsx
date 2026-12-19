'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { Field, inputCls } from '@/components/forms/field';
import { Button } from '@/components/ui/button';
import { assetUrl, friendlyError } from '@/lib/api-client';
import { uploadImage } from '@/services/admin';
import type { LocalizedText } from '@/types/common';

export const blank: LocalizedText = { en: '', hi: '' };
let uid = 0; const useId = () => (useRef(`a${++uid}`).current);

export function Card({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return <section className="card p-5 sm:p-6"><h2 className="text-fluid-h3 text-gold">{title}</h2>{hint && <p className="mt-1 text-sm text-muted">{hint}</p>}<div className="mt-5 space-y-5">{children}</div></section>;
}

export function TextField({ label, value, onChange, type = 'text', hint }: { label: string; value: string; onChange: (v: string) => void; type?: string; hint?: string }) {
  const id = useId();
  return <Field id={id} label={label} hint={hint}><input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} /></Field>;
}
export function AreaField({ label, value, onChange, rows = 4 }: { label: string; value: string; onChange: (v: string) => void; rows?: number }) {
  const id = useId();
  return <Field id={id} label={label}><textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} py-3`} /></Field>;
}
/** English + Hindi side by side (stacked on phones). */
export function LocField({ label, value, onChange, rows }: { label: string; value: LocalizedText; onChange: (v: LocalizedText) => void; rows?: number }) {
  const C = rows ? AreaField : TextField;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <C label={`${label} (English)`} value={value.en} onChange={(en) => onChange({ ...value, en })} rows={rows as number} />
      <C label={`${label} (हिन्दी)`} value={value.hi} onChange={(hi) => onChange({ ...value, hi })} rows={rows as number} />
    </div>
  );
}
export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-[#C5A46D]" />{label}</label>;
}

export function ImageField({ label, value, onChange }: { label: string; value?: string; onChange: (v: string) => void }) {
  const id = useId(); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const pick = async (f?: File) => {
    if (!f) return; setErr('');
    if (f.size > 5 * 1024 * 1024) { setErr('Image must be 5 MB or smaller.'); return; }
    setBusy(true);
    try { onChange(await uploadImage(f)); } catch (e) { setErr(friendlyError(e)); } finally { setBusy(false); }
  };
  return (
    <div>
      <p className="mb-2 text-sm font-medium">{label}</p>
      <div className="flex flex-wrap items-center gap-4">
        {value && <img src={assetUrl(value)} alt="" className="h-20 w-20 rounded-lg border border-line object-cover" />}
        <input id={id} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} />
        <label htmlFor={id} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-gold/60 px-5 text-sm text-gold hover:bg-gold/10">
          {busy ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <ImagePlus aria-hidden className="h-4 w-4" />}{value ? 'Replace image' : 'Upload image'}
        </label>
        {value && <button type="button" onClick={() => onChange('')} className="inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-gold"><X aria-hidden className="h-4 w-4" />Remove</button>}
      </div>
      <p className="mt-1.5 text-xs text-muted">JPG, PNG or WebP, up to 5 MB.</p>
      {err && <p role="alert" className="mt-1.5 text-sm text-[#e08a7a]">{err}</p>}
    </div>
  );
}

export function useLoad<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null); const [error, setError] = useState(''); const [loading, setLoading] = useState(true); const [n, setN] = useState(0);
  useEffect(() => {
    let alive = true; setLoading(true);
    fn().then((d) => { if (alive) { setData(d); setError(''); } }).catch((e) => { if (alive) setError(friendlyError(e)); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, ...deps]);
  return { data, setData, error, loading, reload: () => setN((x) => x + 1) };
}

export function Async({ loading, error, onRetry, children }: { loading: boolean; error: string; onRetry: () => void; children: ReactNode }) {
  if (loading) return <p role="status" className="flex items-center gap-2 py-10 text-muted"><Loader2 aria-hidden className="h-4 w-4 animate-spin" />Loading…</p>;
  if (error) return <div role="alert" className="card p-6"><p className="text-[#e08a7a]">{error}</p><Button variant="outline" className="mt-4" onClick={onRetry}>Try again</Button></div>;
  return <>{children}</>;
}

export function useSaver() {
  const [s, set] = useState<{ kind: 'idle' | 'saving' | 'ok' | 'error'; msg: string }>({ kind: 'idle', msg: '' });
  const run = async (fn: () => Promise<unknown>, okMsg = 'Saved.') => {
    set({ kind: 'saving', msg: '' });
    try { await fn(); set({ kind: 'ok', msg: okMsg }); return true; } catch (e) { set({ kind: 'error', msg: friendlyError(e) }); return false; }
  };
  return { state: s, run, reset: () => set({ kind: 'idle', msg: '' }) };
}
export function SaveBar({ state, label = 'Save changes' }: { state: { kind: string; msg: string }; label?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button type="submit" disabled={state.kind === 'saving'}>{state.kind === 'saving' ? <><Loader2 aria-hidden className="h-4 w-4 animate-spin" />Saving…</> : label}</Button>
      <p role="status" className={`text-sm ${state.kind === 'error' ? 'text-[#e08a7a]' : 'text-gold'}`}>{state.msg}</p>
    </div>
  );
}
export const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
