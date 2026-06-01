import type { DemoIntro as Intro } from '@/lib/demo-intros';

// Presentational "About this demo" panel: what it is, the use case, how to use it.
export function DemoIntro({ intro }: { intro: Intro }) {
  return (
    <div className="card mb-6">
      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-brand-deep">What it is</h3>
          <p className="mt-1.5 text-sm text-ink-soft">{intro.what}</p>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-brand-deep">Use case it solves</h3>
          <p className="mt-1.5 text-sm text-ink-soft">{intro.useCase}</p>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-brand-deep">How to use it</h3>
          <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-sm text-ink-soft">
            {intro.steps.map((s, i) => <li key={i}>{s}</li>)}
          </ol>
        </div>
      </div>
    </div>
  );
}
