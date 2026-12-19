import type { ReactNode } from 'react';
import { Container } from './container';

export function PageHero({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <section className="border-b border-line bg-[radial-gradient(ellipse_at_top_right,rgba(197,164,109,0.1),transparent_55%)] py-12 sm:py-16 lg:py-20">
      <Container>
        <h1 className="text-fluid-hero max-w-3xl text-[clamp(1.875rem,1.3rem+2.6vw,3.25rem)]">{title}</h1>
        <div className="gold-rule mt-5" />
        {lead && <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{lead}</p>}
        {children}
      </Container>
    </section>
  );
}
