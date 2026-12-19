'use client';

import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, FileText, Loader2, Lock, Paperclip, X } from 'lucide-react';
import { ui } from '@/i18n/ui-strings';
import { useLocale } from '@/i18n/locale-provider';
import { acceptAttr, checkFile, formatSize, uploadConstraints } from '@/lib/upload-rules';
import { submitLegalQuery } from '@/services/legal-query';
import { Button } from '@/components/ui/button';
import { friendlyError } from '@/lib/api-client';
import type { PracticeAreaDto } from '@/types/api';
import { Field, inputCls } from './field';

export function LegalQueryForm({ areas }: { areas: PracticeAreaDto[] }) {
  const { locale } = useLocale();
  const t = ui[locale].query;
  const schema = z.object({
    name: z.string().trim().min(2, t.v.name), email: z.string().trim().email(t.v.email),
    phone: z.string().trim().regex(/^(\+91[\s-]?)?[6-9]\d{9}$/, t.v.phone).optional().or(z.literal('')),
    issue: z.string().min(1, t.v.issue), question: z.string().trim().min(20, t.v.question).max(3000),
    consent: z.literal(true, { errorMap: () => ({ message: t.v.consent }) }),
  });
  type Values = z.infer<typeof schema>;
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });
  const [files, setFiles] = useState<File[]>([]);
  const [fileErrors, setFileErrors] = useState<string[]>([]);
  const [state, setState] = useState<{ status: 'idle' | 'ok' | 'error'; count: number; failed: string[] }>({ status: 'idle', count: 0, failed: [] });
  const picker = useRef<HTMLInputElement>(null);
  const [errMsg, setErrMsg] = useState('');

  const onPick = (list: FileList | null) => {
    if (!list) return;
    const next = [...files]; const errs: string[] = [];
    for (const f of Array.from(list)) {
      const p = checkFile(f, next);
      if (p) errs.push(p === 'count' ? t.problems.count : `${f.name} ${t.problems[p]}`); else next.push(f);
    }
    setFiles(next); setFileErrors(errs);
    if (picker.current) picker.current.value = '';
  };

  const onSubmit = async (v: Values) => {
    try {
      const res = await submitLegalQuery({ name: v.name, email: v.email, phone: v.phone || undefined, issue: v.issue, question: v.question, consent: true }, files);
      setState({ status: 'ok', count: res.uploadedFileCount, failed: res.failedFiles ?? [] }); reset(); setFiles([]); setFileErrors([]);
    } catch (e) { setErrMsg(friendlyError(e, t.error)); setState({ status: 'error', count: 0, failed: [] }); }
  };
  const a = (k: keyof Values) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${k}-err` : undefined });

  if (state.status === 'ok') return (
    <div role="status" className="card p-8 text-center">
      <CheckCircle2 aria-hidden className="mx-auto h-12 w-12 text-gold" />
      <h2 className="mt-4 text-2xl">{t.okTitle}</h2>
      <p className="mx-auto mt-3 max-w-md text-muted">{t.ok}</p>
      {state.count > 0 && <p className="mt-2 text-sm text-gold">{state.count} {t.files}</p>}
      {state.failed.length > 0 && <p role="alert" className="mt-3 text-sm text-[#e08a7a]">{t.partial} {state.failed.join(', ')}</p>}
      <Button variant="outline" className="mt-6" onClick={() => setState({ status: 'idle', count: 0, failed: [] })}>{t.again}</Button>
    </div>);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card space-y-5 p-5 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label={t.name} error={errors.name?.message}><input id="name" autoComplete="name" className={inputCls} {...a('name')} {...register('name')} /></Field>
        <Field id="email" label={t.email} error={errors.email?.message}><input id="email" type="email" autoComplete="email" className={inputCls} {...a('email')} {...register('email')} /></Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="phone" label={t.phone} error={errors.phone?.message}><input id="phone" type="tel" inputMode="tel" autoComplete="tel" className={inputCls} {...a('phone')} {...register('phone')} /></Field>
        <Field id="issue" label={t.issue} error={errors.issue?.message}>
          <select id="issue" defaultValue="" className={inputCls} {...a('issue')} {...register('issue')}>
            <option value="" disabled>{t.select}</option>
            {areas.map((p) => <option key={p.slug} value={p.slug}>{p.title[locale]}</option>)}<option value="other">{t.other}</option>
          </select>
        </Field>
      </div>
      <Field id="question" label={t.question} error={errors.question?.message}><textarea id="question" rows={6} className={`${inputCls} py-3`} {...a('question')} {...register('question')} /></Field>

      <div>
        <p className="mb-2 text-sm font-medium">{t.attach}</p>
        <input ref={picker} id="files" type="file" multiple accept={acceptAttr} className="sr-only" onChange={(e) => onPick(e.target.files)} />
        <label htmlFor="files" className="flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gold/50 px-4 py-4 text-sm text-gold hover:bg-gold/10 focus-within:outline focus-within:outline-2 focus-within:outline-gold">
          <Paperclip aria-hidden className="h-4 w-4" />{t.choose}
        </label>
        <p className="mt-2 text-xs text-muted">{t.limits.replace('{n}', String(uploadConstraints.maxFiles)).replace('{s}', formatSize(uploadConstraints.maxSizeBytes))}</p>
        {fileErrors.length > 0 && <ul role="alert" className="mt-2 space-y-1 text-sm text-[#e08a7a]">{fileErrors.map((e) => <li key={e}>{e}</li>)}</ul>}
        {files.length > 0 && (
          <ul className="mt-3 space-y-2">
            {files.map((f) => (
              <li key={f.name + f.size} className="flex items-center gap-3 rounded-lg border border-line bg-bg px-3 py-2 text-sm">
                <FileText aria-hidden className="h-4 w-4 shrink-0 text-gold" />
                <span className="min-w-0 flex-1 truncate">{f.name}</span><span className="shrink-0 text-xs text-muted">{formatSize(f.size)}</span>
                <button type="button" aria-label={`${t.remove} ${f.name}`} onClick={() => setFiles((c) => c.filter((x) => x !== f))} className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-muted hover:text-gold"><X aria-hidden className="h-4 w-4" /></button>
              </li>))}
          </ul>)}
      </div>

      <aside className="flex gap-3 rounded-lg border border-line bg-bg p-4 text-sm text-muted">
        <Lock aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
        <div><p className="font-medium text-ink">{t.privTitle}</p><p className="mt-1 leading-relaxed">{t.priv}</p></div>
      </aside>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-muted">
          <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#C5A46D]" {...a('consent')} {...register('consent')} /><span>{t.consent}</span>
        </label>
        {errors.consent && <p id="consent-err" role="alert" className="mt-1.5 text-sm text-[#e08a7a]">{errors.consent.message}</p>}
      </div>
      {state.status === 'error' && <p role="alert" className="text-sm text-[#e08a7a]">{errMsg || t.error}</p>}
      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">{isSubmitting ? <><Loader2 aria-hidden className="h-4 w-4 animate-spin" />{t.sending}</> : t.submit}</Button>
    </form>
  );
}
