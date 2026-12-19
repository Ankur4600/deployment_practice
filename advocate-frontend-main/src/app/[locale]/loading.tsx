/** Shown instantly while the next page is being prepared, so a click always gives visible feedback. */
export default function Loading() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <div aria-hidden className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden"><div className="h-full w-1/3 animate-loadbar bg-gold" /></div>
      <div aria-hidden className="mx-auto w-full max-w-content px-4 py-14 xs:px-5 sm:px-8 sm:py-20 lg:px-10">
        <div className="h-9 w-3/4 max-w-xl animate-pulse rounded bg-surface" />
        <div className="mt-6 h-3 w-24 animate-pulse rounded bg-surface" />
        <div className="mt-8 space-y-3"><div className="h-4 w-full max-w-2xl animate-pulse rounded bg-surface" /><div className="h-4 w-5/6 max-w-xl animate-pulse rounded bg-surface" /></div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-40 animate-pulse rounded-card border border-line bg-surface" />)}</div>
      </div>
    </div>
  );
}
