'use client';

import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { consultationSchema, type ConsultationInput } from '@/lib/schemas';
import { pagesDict } from '@/i18n/pages';
import { useLocale } from '@/i18n/locale-provider';
import { submitConsultation } from '@/services/consultation';
import { Button } from '@/components/ui/button';
import { friendlyError } from '@/lib/api-client';
import type { PracticeAreaDto } from '@/types/api';
import { cn } from '@/lib/cn';

const input = 'min-h-12 w-full rounded-lg border border-line bg-bg px-4 text-base text-ink placeholder:text-muted/60 focus:border-gold';

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">{label}</label>
      {children}
      {error && <p id={`${id}-err`} role="alert" className="mt-1.5 text-sm text-[#e08a7a]">{error}</p>}
    </div>
  );
}

export function ConsultationForm({ defaultIssue, areas }: { defaultIssue?: string; areas: PracticeAreaDto[] }) {
  const { locale } = useLocale();
  const t = pagesDict[locale].consult;
  const schema = useMemo(() => consultationSchema(t.v), [t.v]);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errMsg, setErrMsg] = useState('');
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ConsultationInput>({
    resolver: zodResolver(schema),
    defaultValues: { contactMethod: 'phone', ...(defaultIssue ? { issue: defaultIssue } : {}) },
  });

  const onSubmit = async (data: ConsultationInput) => {
    try { await submitConsultation(data); setStatus('success'); reset(); } catch (e) { setErrMsg(friendlyError(e, t.error)); setStatus('error'); }
  };
  const aria = (k: keyof ConsultationInput) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${k}-err` : undefined });

  if (status === 'success') {
    return (
      <div role="status" className="card p-8 text-center">
        <CheckCircle2 aria-hidden className="mx-auto h-12 w-12 text-gold" />
        <h2 className="mt-4 text-2xl">{t.successTitle}</h2>
        <p className="mx-auto mt-3 max-w-md text-muted">{t.successBody}</p>
        <Button variant="outline" className="mt-6" onClick={() => setStatus('idle')}>{t.again}</Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card space-y-5 p-5 sm:p-8">
      <Field id="name" label={t.fields.name} error={errors.name?.message}>
        <input id="name" autoComplete="name" className={input} {...aria('name')} {...register('name')} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="phone" label={t.fields.phone} error={errors.phone?.message}>
          <input id="phone" type="tel" inputMode="tel" autoComplete="tel" className={input} {...aria('phone')} {...register('phone')} />
        </Field>
        <Field id="email" label={t.fields.email} error={errors.email?.message}>
          <input id="email" type="email" autoComplete="email" className={input} {...aria('email')} {...register('email')} />
        </Field>
      </div>
      <Field id="issue" label={t.fields.issue} error={errors.issue?.message}>
        <select id="issue" defaultValue="" className={input} {...aria('issue')} {...register('issue')}>
          <option value="" disabled>{t.select}</option>
          {areas.map((a) => <option key={a.slug} value={a.slug}>{a.title[locale]}</option>)}
          <option value="other">{locale === 'hi' ? 'अन्य' : 'Other'}</option>
        </select>
      </Field>
      <Field id="description" label={t.fields.description} error={errors.description?.message}>
        <textarea id="description" rows={5} className={cn(input, 'py-3')} {...aria('description')} {...register('description')} />
      </Field>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t.fields.contactMethod}</legend>
        <div className="flex flex-wrap gap-2">
          {(['phone', 'email', 'whatsapp'] as const).map((m) => (
            <label key={m} className="has-[:checked]:border-gold has-[:checked]:text-gold inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line px-4 text-sm">
              <input type="radio" value={m} className="accent-[#C5A46D]" {...register('contactMethod')} />{t.methods[m]}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-muted">
          <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#C5A46D]" {...aria('consent')} {...register('consent')} />
          <span>{t.consentText}</span>
        </label>
        {errors.consent && <p id="consent-err" role="alert" className="mt-1.5 text-sm text-[#e08a7a]">{errors.consent.message}</p>}
      </div>
      {status === 'error' && <p role="alert" className="text-sm text-[#e08a7a]">{errMsg || t.error}</p>}
      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting ? <><Loader2 aria-hidden className="h-4 w-4 animate-spin" />{t.sending}</> : t.submit}
      </Button>
    </form>
  );
}
