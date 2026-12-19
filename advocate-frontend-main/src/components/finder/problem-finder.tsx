'use client';

import { useState } from 'react';
import { ArrowLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useLocale } from '@/i18n/locale-provider';
import { localePath } from '@/i18n/config';
import { finderNodes, finderStart } from '@/mocks/problem-finder';
import { practiceAreas } from '@/mocks/practice-areas';
import { ButtonLink } from '@/components/ui/button';

const L = {
  en: { back: 'Back', restart: 'Start over', step: 'Step', result: 'General information', view: 'View practice area', book: 'Request a consultation', note: 'This tool gives general information only. It is not legal advice and does not create an advocate–client relationship.' },
  hi: { back: 'पीछे', restart: 'फिर से शुरू करें', step: 'चरण', result: 'सामान्य जानकारी', view: 'कार्य क्षेत्र देखें', book: 'परामर्श का अनुरोध करें', note: 'यह उपकरण केवल सामान्य जानकारी देता है। यह कानूनी सलाह नहीं है और इससे अधिवक्ता–मुवक्किल संबंध स्थापित नहीं होता।' },
};

export function ProblemFinder() {
  const { locale } = useLocale();
  const t = L[locale];
  const [path, setPath] = useState<string[]>([finderStart]);
  const node = finderNodes[path[path.length - 1] ?? finderStart];
  if (!node) return null;
  const area = node.result && practiceAreas.find((a) => a.slug === node.result?.issueSlug);

  return (
    <div className="card p-5 sm:p-8">
      <div className="mb-5 flex items-center justify-between gap-3 text-xs text-muted">
        <span>{t.step} {path.length}</span>
        <div className="flex gap-1">
          {path.length > 1 && <button type="button" onClick={() => setPath((p) => p.slice(0, -1))} className="inline-flex min-h-11 items-center gap-1 px-3 hover:text-gold"><ArrowLeft aria-hidden className="h-4 w-4" />{t.back}</button>}
          {path.length > 1 && <button type="button" onClick={() => setPath([finderStart])} className="inline-flex min-h-11 items-center gap-1 px-3 hover:text-gold"><RotateCcw aria-hidden className="h-4 w-4" />{t.restart}</button>}
        </div>
      </div>
      <div aria-live="polite">
        {node.question && node.options && (
          <>
            <h2 className="text-fluid-h3">{node.question[locale]}</h2>
            <ul className="mt-5 space-y-3">
              {node.options.map((o) => (
                <li key={o.next + o.label.en}>
                  <button type="button" onClick={() => setPath((p) => [...p, o.next])}
                    className="flex min-h-14 w-full items-center justify-between gap-3 rounded-lg border border-line bg-bg px-4 py-3 text-left transition-colors hover:border-gold">
                    <span>{o.label[locale]}</span><ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-gold" />
                  </button>
                </li>))}
            </ul>
          </>)}
        {node.result && (
          <>
            <p className="text-xs uppercase tracking-[0.2em] text-gold">{t.result}</p>
            <h2 className="mt-2 text-fluid-h3">{node.result.title[locale]}</h2>
            <p className="mt-3 leading-relaxed text-muted">{node.result.info[locale]}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={`${localePath(locale, '/consultation')}?issue=${node.result.issueSlug}`}>{t.book}</ButtonLink>
              {area && <ButtonLink variant="outline" href={localePath(locale, `/practice-areas/${area.slug}`)}>{t.view}</ButtonLink>}
            </div>
          </>)}
      </div>
      <p className="mt-8 border-t border-line pt-4 text-xs leading-relaxed text-muted">{t.note}</p>
    </div>
  );
}
