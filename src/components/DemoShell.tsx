import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '@/components/icons';
import { DemoIntro } from '@/components/demo/DemoIntro';
import { DEMO_INTROS } from '@/lib/demo-intros';

// No-auth shell for an open-source demo page: header + intro + the demo.
export function DemoShell({
  brand, iconName, introKey, title, subtitle, children,
}: {
  brand: string;
  iconName: string;
  introKey: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const intro = DEMO_INTROS[introKey];
  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-black/5 bg-white">
        <div className="container-app flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-ink">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white"><Icon name={iconName} width={18} height={18} /></span>
            {brand}
          </Link>
          <Link href="/" className="text-sm font-semibold text-brand-deep hover:underline">← All demos</Link>
        </div>
      </header>
      <main className="container-app py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-ink">{title}</h1>
          <p className="mt-1 max-w-2xl text-ink-soft">{subtitle}</p>
        </div>
        {intro && <DemoIntro intro={intro} />}
        {children}
      </main>
    </div>
  );
}
