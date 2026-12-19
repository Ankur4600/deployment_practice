'use client';

import { useState, type FormEvent } from 'react';
import { saveContent } from '@/services/admin';
import { getSiteContent } from '@/services/site';
import type { LegalPageContent } from '@/types/api';
import { Async, blank, Card, LocField, SaveBar, useLoad, useSaver } from '@/components/admin/kit';
import { Button } from '@/components/ui/button';

const KEYS = [['privacy', 'Privacy Policy'], ['terms', 'Terms of Use'], ['disclaimer', 'Disclaimer']] as const;
type Key = (typeof KEYS)[number][0];

function Editor({ k, initial }: { k: Key; initial?: LegalPageContent }) {
  const [c, setC] = useState<LegalPageContent>({ title: blank, sections: [], ...initial });
  const saver = useSaver();
  const upd = (i: number, patch: Partial<LegalPageContent['sections'][number]>) => setC({ ...c, sections: c.sections.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
  return (
    <form onSubmit={(e: FormEvent) => { e.preventDefault(); void saver.run(() => saveContent(k, c)); }}><Card title="Edit page" hint="Have these pages reviewed by a qualified professional before relying on them.">
      <LocField label="Page title" value={c.title} onChange={(title) => setC({ ...c, title })} />
      {c.sections.map((s, i) => (
        <div key={i} className="space-y-4 rounded-lg border border-line p-4">
          <LocField label={`Section ${i + 1} heading`} value={s.h} onChange={(h) => upd(i, { h })} />
          <LocField label="Text" value={s.p} onChange={(p) => upd(i, { p })} rows={4} />
          <Button type="button" variant="ghost" onClick={() => setC({ ...c, sections: c.sections.filter((_, j) => j !== i) })}>Remove section</Button>
        </div>))}
      <Button type="button" variant="outline" onClick={() => setC({ ...c, sections: [...c.sections, { h: blank, p: blank }] })}>Add section</Button>
      <SaveBar state={saver.state} />
    </Card></form>
  );
}

export default function LegalPages() {
  const [k, setK] = useState<Key>('privacy');
  const { data, error, loading, reload } = useLoad(getSiteContent);
  return (
    <div><h1 className="text-[clamp(1.5rem,1.2rem+1.5vw,2.25rem)]">Legal Pages</h1><div className="gold-rule mt-3" />
      <div className="mt-6 flex flex-wrap gap-2">{KEYS.map(([key, label]) => <button key={key} type="button" onClick={() => setK(key)} aria-pressed={k === key} className={`min-h-11 rounded-full border px-4 text-sm ${k === key ? 'border-gold bg-gold text-bg' : 'border-line text-muted hover:border-gold'}`}>{label}</button>)}</div>
      <div className="mt-6"><Async loading={loading} error={error} onRetry={reload}>{data && <Editor key={k} k={k} initial={data[k]} />}</Async></div>
    </div>
  );
}
