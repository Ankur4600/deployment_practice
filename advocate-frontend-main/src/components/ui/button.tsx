import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'outline' | 'ghost';
const base =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold tracking-wide transition-colors duration-200 disabled:opacity-50 disabled:pointer-events-none';
const variants: Record<Variant, string> = {
  primary: 'bg-gold text-bg hover:bg-[#d4b57e]',
  outline: 'border border-gold/60 text-gold hover:bg-gold/10',
  ghost: 'text-ink hover:text-gold',
};

export function ButtonLink({ href, variant = 'primary', className, children, ...rest }:
  { href: string; variant?: Variant; children: ReactNode } & Omit<ComponentProps<typeof Link>, 'href'>) {
  return <Link href={href} className={cn(base, variants[variant], className)} {...rest}>{children}</Link>;
}

export function Button({ variant = 'primary', className, ...rest }: { variant?: Variant } & ComponentProps<'button'>) {
  return <button className={cn(base, variants[variant], className)} {...rest} />;
}
