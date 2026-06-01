'use client';

import { useState } from 'react';
import { DataLoader } from '@/components/demo/DataLoader';
import { DictionaryIcon } from '@/components/icons';

interface DictColumn {
  name: string; display: string; type: string; nullPct: number; distinct: number; examples: string[];
  businessName: string; description: string; pii: boolean; sensitivity: 'none' | 'low' | 'medium' | 'high';
}
interface DictResult { name: string; rowCount: number; piiCount: number; columns: DictColumn[]; markdown: string }

const SENS_TONE: Record<string, string> = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-amber-100 text-amber-800',
  low: 'bg-yellow-50 text-yellow-700',
  none: 'bg-gray-100 text-gray-500',
};

export function DataDictDemo() {
  const [result, setResult] = useState<DictResult | null>(null);
  const [busy, setBusy] = useState(false);

  function download() {
    if (!result) return;
    const blob = new Blob([result.markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `data-dictionary-${result.name.replace(/\.[^.]+$/, '')}.md`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <DataLoader endpoint="/api/demo/data-dict" buttonLabel="Generate dictionary" onBusyChange={setBusy} onResult={(d) => setResult(d as DictResult)} />

      <div className="card flex min-h-[460px] flex-col">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-brand-deep">
            <DictionaryIcon width={20} height={20} />
            <h2 className="font-semibold text-ink">Data dictionary</h2>
          </div>
          {result && <button onClick={download} className="btn-outline px-3 py-1.5 text-xs">Download Markdown</button>}
        </div>

        {!result && !busy && <div className="flex flex-1 items-center justify-center text-center text-sm text-ink-soft">Load a dataset to generate column descriptions, PII flags, and sensitivity ratings.</div>}
        {busy && <div className="flex flex-1 items-center justify-center text-sm text-ink-soft">Documenting columns…</div>}

        {result && (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-3 text-sm">
              <span className="rounded-xl bg-brand-light/50 px-4 py-2"><b className="text-ink">{result.columns.length}</b> <span className="text-ink-soft">columns</span></span>
              <span className="rounded-xl bg-brand-light/50 px-4 py-2"><b className="text-ink">{result.rowCount.toLocaleString()}</b> <span className="text-ink-soft">rows</span></span>
              <span className={`rounded-xl px-4 py-2 ${result.piiCount ? 'bg-red-50 text-red-700' : 'bg-brand-light/50 text-ink-soft'}`}><b>{result.piiCount}</b> PII column{result.piiCount === 1 ? '' : 's'}</span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-black/10">
              <table className="w-full text-sm">
                <thead className="bg-brand-light/50">
                  <tr>
                    {['Column', 'Business name', 'Type', 'PII', 'Sensitivity', 'Description'].map((h) => (
                      <th key={h} className="whitespace-nowrap px-3 py-2 text-left font-medium text-ink">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.columns.map((c) => (
                    <tr key={c.name} className="border-t border-black/5 align-top text-ink-soft">
                      <td className="px-3 py-2 font-medium text-ink">{c.display}</td>
                      <td className="px-3 py-2">{c.businessName}</td>
                      <td className="px-3 py-2">{c.type}</td>
                      <td className="px-3 py-2">{c.pii ? <span className="rounded bg-red-100 px-1.5 py-0.5 text-xs font-medium text-red-700">PII</span> : '—'}</td>
                      <td className="px-3 py-2"><span className={`rounded px-1.5 py-0.5 text-xs font-medium capitalize ${SENS_TONE[c.sensitivity]}`}>{c.sensitivity}</span></td>
                      <td className="px-3 py-2">{c.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
