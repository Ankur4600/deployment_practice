'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { useForm, type FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Eye, EyeOff, Loader2, MailCheck } from 'lucide-react';
import { localePath } from '@/i18n/config';
import { useLocale } from '@/i18n/locale-provider';
import { ui } from '@/i18n/ui-strings';
import { forgotSchema, loginSchema, registerSchema, resetSchema } from '@/lib/auth-schemas';
import * as authApi from '@/services/auth';
import { Button } from '@/components/ui/button';
import { Field, inputCls } from '@/components/forms/field';
import { useAuth } from './auth-provider';

function useAuthText() { const { locale } = useLocale(); return { locale, t: ui[locale].auth }; }

export function AuthCard({ title, lead, children, footer }: { title: string; lead: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 xs:px-5 sm:py-16">
      <h1 className="text-center text-[clamp(1.75rem,1.3rem+1.8vw,2.5rem)]">{title}</h1>
      <div className="gold-rule mx-auto mt-4" />
      <p className="mt-4 text-center text-sm text-muted">{lead}</p>
      <div className="card mt-8 p-5 sm:p-8">{children}</div>
      {footer && <p className="mt-6 text-center text-sm text-muted">{footer}</p>}
    </div>
  );
}

function PasswordInput({ id, label, error, hint, reg, autoComplete }: { id: string; label: string; error?: string; hint?: string; reg: object; autoComplete: string }) {
  const { t } = useAuthText(); const [show, setShow] = useState(false);
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <div className="relative">
        <input id={id} type={show ? 'text' : 'password'} autoComplete={autoComplete} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className={`${inputCls} pr-20`} {...reg} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show} className="absolute inset-y-0 right-0 inline-flex min-w-16 items-center justify-center gap-1 px-3 text-xs text-muted hover:text-gold">
          {show ? <EyeOff aria-hidden className="h-4 w-4" /> : <Eye aria-hidden className="h-4 w-4" />}{show ? t.hide : t.show}
        </button>
      </div>
    </Field>
  );
}

const Submit = ({ busy, children }: { busy: boolean; children: ReactNode }) => {
  const { t } = useAuthText();
  return <Button type="submit" disabled={busy} className="w-full">{busy ? <><Loader2 aria-hidden className="h-4 w-4 animate-spin" />{t.loading}</> : children}</Button>;
};
const ErrorLine = ({ show }: { show: boolean }) => { const { t } = useAuthText(); return show ? <p role="alert" className="text-sm text-[#e08a7a]">{t.error}</p> : null; };
const msg = (e: FieldErrors, k: string) => (e[k]?.message as string | undefined);

export function LoginForm({ next }: { next?: string }) {
  const { locale, t } = useAuthText(); const router = useRouter(); const { setSession } = useAuth();
  const [failed, setFailed] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string; password: string }>({ resolver: zodResolver(loginSchema(t.v)) });
  const go = (role: string) => {
    const safe = next && next.startsWith(`/${locale}/`) ? next : role === 'ADMIN' ? localePath(locale, '/admin') : role === 'STUDENT' ? localePath(locale, '/student') : localePath(locale);
    router.push(safe);
  };
  const onSubmit = async (v: { email: string; password: string }) => { try { const u = await authApi.login(v); setSession(u); go(u.role); } catch { setFailed(true); } };
  return (
    <AuthCard title={t.loginTitle} lead={t.loginLead} footer={<>{t.noAcct} <Link className="text-gold hover:underline" href={localePath(locale, '/register')}>{t.register}</Link></>}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Field id="email" label={t.email} error={msg(errors, 'email')}><input id="email" type="email" autoComplete="email" className={inputCls} aria-invalid={!!errors.email} {...register('email')} /></Field>
        <PasswordInput id="password" label={t.password} error={msg(errors, 'password')} reg={register('password')} autoComplete="current-password" />
        <ErrorLine show={failed} />
        <Submit busy={isSubmitting}>{t.loginBtn}</Submit>
        <p className="text-center text-sm"><Link className="inline-flex min-h-11 items-center text-gold hover:underline" href={localePath(locale, '/forgot-password')}>{t.forgot}</Link></p>
        <p className="rounded-lg border border-line bg-bg p-3 text-xs leading-relaxed text-muted">{t.mockNote}</p>
      </form>
    </AuthCard>
  );
}

export function RegisterForm() {
  const { locale, t } = useAuthText(); const router = useRouter(); const [failed, setFailed] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ name: string; email: string; password: string; confirm: string; consent: boolean }>({ resolver: zodResolver(registerSchema(t.v)) });
  const onSubmit = async (v: { name: string; email: string; password: string }) => { try { await authApi.register({ name: v.name, email: v.email, password: v.password }); router.push(`${localePath(locale, '/verify-email')}?email=${encodeURIComponent(v.email)}`); } catch { setFailed(true); } };
  return (
    <AuthCard title={t.regTitle} lead={t.regLead} footer={<>{t.haveAcct} <Link className="text-gold hover:underline" href={localePath(locale, '/login')}>{t.signIn}</Link></>}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Field id="name" label={t.name} error={msg(errors, 'name')}><input id="name" autoComplete="name" className={inputCls} aria-invalid={!!errors.name} {...register('name')} /></Field>
        <Field id="email" label={t.email} error={msg(errors, 'email')}><input id="email" type="email" autoComplete="email" className={inputCls} aria-invalid={!!errors.email} {...register('email')} /></Field>
        <PasswordInput id="password" label={t.password} hint={t.pwHint} error={msg(errors, 'password')} reg={register('password')} autoComplete="new-password" />
        <PasswordInput id="confirm" label={t.confirm} error={msg(errors, 'confirm')} reg={register('confirm')} autoComplete="new-password" />
        <div>
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-muted"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#C5A46D]" {...register('consent')} /><span>{t.regConsent}</span></label>
          {errors.consent && <p role="alert" className="mt-1.5 text-sm text-[#e08a7a]">{msg(errors, 'consent')}</p>}
        </div>
        <ErrorLine show={failed} /><Submit busy={isSubmitting}>{t.regBtn}</Submit>
      </form>
    </AuthCard>
  );
}

export function ForgotForm() {
  const { locale, t } = useAuthText(); const [done, setDone] = useState(false); const [failed, setFailed] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string }>({ resolver: zodResolver(forgotSchema(t.v)) });
  const onSubmit = async (v: { email: string }) => { try { await authApi.requestPasswordReset(v.email); setDone(true); } catch { setFailed(true); } };
  return (
    <AuthCard title={t.forgotTitle} lead={t.forgotLead} footer={<Link className="text-gold hover:underline" href={localePath(locale, '/login')}>{t.signIn}</Link>}>
      {done ? <div role="status" className="text-center"><MailCheck aria-hidden className="mx-auto h-10 w-10 text-gold" /><p className="mt-3 text-sm text-muted">{t.forgotDone}</p>
          <Link className="mt-4 inline-flex min-h-11 items-center text-sm text-gold hover:underline" href={`${localePath(locale, '/reset-password')}?token=demo`}>{t.resetTitle} →</Link></div> : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <Field id="email" label={t.email} error={msg(errors, 'email')}><input id="email" type="email" autoComplete="email" className={inputCls} aria-invalid={!!errors.email} {...register('email')} /></Field>
          <ErrorLine show={failed} /><Submit busy={isSubmitting}>{t.forgotBtn}</Submit>
        </form>)}
    </AuthCard>
  );
}

export function ResetForm({ token }: { token?: string }) {
  const { locale, t } = useAuthText(); const [done, setDone] = useState(false); const [failed, setFailed] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ password: string; confirm: string }>({ resolver: zodResolver(resetSchema(t.v)) });
  const onSubmit = async (v: { password: string }) => { try { await authApi.resetPassword({ token: token ?? '', password: v.password }); setDone(true); } catch { setFailed(true); } };
  return (
    <AuthCard title={t.resetTitle} lead={t.resetLead}>
      {done ? <div role="status" className="text-center"><CheckCircle2 aria-hidden className="mx-auto h-10 w-10 text-gold" /><p className="mt-3 text-sm text-muted">{t.resetDone}</p>
          <Link className="mt-4 inline-flex min-h-11 items-center text-gold hover:underline" href={localePath(locale, '/login')}>{t.toLogin}</Link></div> : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <PasswordInput id="password" label={t.password} hint={t.pwHint} error={msg(errors, 'password')} reg={register('password')} autoComplete="new-password" />
          <PasswordInput id="confirm" label={t.confirm} error={msg(errors, 'confirm')} reg={register('confirm')} autoComplete="new-password" />
          <ErrorLine show={failed} /><Submit busy={isSubmitting}>{t.resetBtn}</Submit>
        </form>)}
    </AuthCard>
  );
}

export function VerifyPanel({ email }: { email?: string }) {
  const { locale, t } = useAuthText(); const [status, setStatus] = useState<'idle' | 'busy' | 'verified' | 'resent'>('idle');
  const verify = async () => { setStatus('busy'); await authApi.verifyEmail('demo-token'); setStatus('verified'); };
  const resend = async () => { setStatus('busy'); await authApi.resendVerification(email ?? ''); setStatus('resent'); };
  return (
    <AuthCard title={t.verifyTitle} lead={email ? `${t.verifyLead} (${email})` : t.verifyLead}>
      <div role="status" className="space-y-4 text-center">
        {status === 'verified' ? (<><CheckCircle2 aria-hidden className="mx-auto h-10 w-10 text-gold" /><p className="text-sm text-muted">{t.verified}</p>
            <Link className="inline-flex min-h-11 items-center text-gold hover:underline" href={localePath(locale, '/login')}>{t.toLogin}</Link></>) : (<>
          <MailCheck aria-hidden className="mx-auto h-10 w-10 text-gold" />
          {status === 'resent' && <p className="text-sm text-muted">{t.resent}</p>}
          <Button className="w-full" disabled={status === 'busy'} onClick={verify}>{t.verifyBtn}</Button>
          <Button variant="outline" className="w-full" disabled={status === 'busy'} onClick={resend}>{t.resend}</Button></>)}
      </div>
    </AuthCard>
  );
}
