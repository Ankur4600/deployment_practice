'use client';

import { useState, type FormEvent } from 'react';
import { saveContent } from '@/services/admin';
import { getSiteContent } from '@/services/site';
import type { AboutContent, HomeContent, SiteSettings } from '@/types/api';
import { Async, blank, Card, ImageField, LocField, SaveBar, TextField, useLoad, useSaver } from '@/components/admin/kit';

function SettingsForm({ initial }: { initial?: SiteSettings }) {
  const [s, setS] = useState<SiteSettings>({ name: blank, title: blank, tagline: blank, values: [], phone: '', email: '', address: blank, mapUrl: '', social: {}, ...initial });
  const saver = useSaver();
  const submit = (e: FormEvent) => { e.preventDefault(); void saver.run(() => saveContent('settings', s)); };
  return (
    <form onSubmit={submit}><Card title="Contact & identity" hint="Shown in the header, footer, About and Contact pages.">
      <ImageField label="Logo (optional)" value={s.logoUrl} onChange={(logoUrl) => setS({ ...s, logoUrl })} />
      <LocField label="Name" value={s.name} onChange={(name) => setS({ ...s, name })} />
      <LocField label="Designation" value={s.title} onChange={(title) => setS({ ...s, title })} />
      <LocField label="Tagline" value={s.tagline} onChange={(tagline) => setS({ ...s, tagline })} />
      <div className="grid gap-4 md:grid-cols-2"><TextField label="Phone" value={s.phone} onChange={(phone) => setS({ ...s, phone })} type="tel" /><TextField label="Email" value={s.email} onChange={(email) => setS({ ...s, email })} type="email" /></div>
      <LocField label="Office address" value={s.address} onChange={(address) => setS({ ...s, address })} rows={3} />
      <SaveBar state={saver.state} />
    </Card></form>
  );
}
function HomeForm({ initial }: { initial?: HomeContent }) {
  const [h, setH] = useState<HomeContent>({ heroTitle: blank, heroSubtitle: blank, ...initial });
  const saver = useSaver();
  return (
    <form onSubmit={(e) => { e.preventDefault(); void saver.run(() => saveContent('home', h)); }}><Card title="Home page hero" hint="The big heading and text at the top of the home page.">
      <ImageField label="Hero background picture (optional)" value={h.heroImageUrl} onChange={(heroImageUrl) => setH({ ...h, heroImageUrl })} />
      <LocField label="Heading" value={h.heroTitle} onChange={(heroTitle) => setH({ ...h, heroTitle })} rows={2} />
      <LocField label="Sub-heading" value={h.heroSubtitle} onChange={(heroSubtitle) => setH({ ...h, heroSubtitle })} rows={3} />
      <SaveBar state={saver.state} />
    </Card></form>
  );
}
function AboutForm({ initial }: { initial?: AboutContent }) {
  const [a, setA] = useState<AboutContent>({ title: blank, body: blank, ...initial });
  const saver = useSaver();
  return (
    <form onSubmit={(e) => { e.preventDefault(); void saver.run(() => saveContent('about', a)); }}><Card title="About page" hint="Leave a blank line between paragraphs.">
      <LocField label="Page title" value={a.title} onChange={(title) => setA({ ...a, title })} />
      <LocField label="Text" value={a.body} onChange={(body) => setA({ ...a, body })} rows={8} />
      <SaveBar state={saver.state} />
    </Card></form>
  );
}

export default function SitePage() {
  const { data, error, loading, reload } = useLoad(getSiteContent);
  return (
    <div><h1 className="text-[clamp(1.5rem,1.2rem+1.5vw,2.25rem)]">Site & Home</h1><div className="gold-rule mt-3" />
      <div className="mt-8 space-y-6"><Async loading={loading} error={error} onRetry={reload}>
        {data && <><SettingsForm initial={data.settings} /><HomeForm initial={data.home} /><AboutForm initial={data.about} /></>}
      </Async></div>
    </div>
  );
}

