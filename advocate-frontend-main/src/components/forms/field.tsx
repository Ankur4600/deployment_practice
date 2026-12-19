import type { ReactNode } from 'react';

export const inputCls = 'min-h-12 w-full rounded-lg border border-line bg-bg px-4 text-base text-ink placeholder:text-muted/60 focus:border-gold';

export function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">{label}</label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-err`} role="alert" className="mt-1.5 text-sm text-[#e08a7a]">{error}</p>}
    </div>
  );
}
