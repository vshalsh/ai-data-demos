'use client';

import { useState } from 'react';
import { DataLoader } from '@/components/demo/DataLoader';
import { MiniChart } from '@/components/demo/MiniChart';
import { DashboardIcon } from '@/components/icons';

interface ColumnProfile {
  name: string; display: string; type: string;
  nullPct: number; distinct: number; distinctPct: number;
  min?: number; max?: number; mean?: number; median?: number; stddev?: number; outliers?: number;
  detectedFormat?: string; formatMatchPct?: number;
  topValues: { value: string; count: number }[];
}
interface Chart { title: string; type: 'bar' | 'line'; points: { label: string; value: number }[] }
interface EdaResult {
  name: string; rowCount: number; columnCount: number;
  columns: ColumnProfile[]; charts: Chart[];
  narrative: { headline: string; insights: string[] };
}

export function EdaDemo() {
  const [result, setResult] = useState<EdaResult | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <DataLoader endpoint="/api/demo/eda" buttonLabel="Analyze CSV" onBusyChange={setBusy} onResult={(d) => setResult(d as EdaResult)} />

      <div className="card flex min-h-[460px] flex-col">
        <div className="flex items-center gap-2 text-brand-deep">
          <DashboardIcon width={20} height={20} />
          <h2 className="font-semibold text-ink">Dashboard</h2>
        </div>

        {!result && !busy && <div className="flex flex-1 items-center justify-center text-center text-sm text-ink-soft">Load a dataset to generate an instant profile, charts, and an AI summary.</div>}
        {busy && <div className="flex flex-1 items-center justify-center text-sm text-ink-soft">Profiling the dataset…</div>}

        {result && (
          <div className="mt-4 space-y-6">
            <div className="flex flex-wrap gap-3">
              <Stat label="Rows" value={result.rowCount.toLocaleString()} />
              <Stat label="Columns" value={String(result.columnCount)} />
              <Stat label="Numeric" value={String(result.columns.filter((c) => c.type !== 'TEXT').length)} />
              <Stat label="Text" value={String(result.columns.filter((c) => c.type === 'TEXT').length)} />
            </div>

            {result.narrative?.headline && (
              <div className="rounded-xl border border-brand/20 bg-brand-light/40 p-4">
                <p className="font-semibold text-ink">{result.narrative.headline}</p>
                {result.narrative.insights?.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-soft">
                    {result.narrative.insights.map((it, i) => <li key={i}>{it}</li>)}
                  </ul>
                )}
              </div>
            )}

            {result.charts.length > 0 && (
              <div className="grid gap-5 sm:grid-cols-2">
                {result.charts.map((c, i) => (
                  <div key={i} className="rounded-xl border border-black/10 p-3">
                    <p className="mb-1 text-sm font-medium text-ink">{c.title}</p>
                    <MiniChart type={c.type} points={c.points} height={220} />
                  </div>
                ))}
              </div>
            )}

            <div>
              <h3 className="mb-2 text-sm font-semibold text-ink">Column profile</h3>
              <div className="overflow-x-auto rounded-xl border border-black/10">
                <table className="w-full text-sm">
                  <thead className="bg-brand-light/50">
                    <tr>
                      {['Column', 'Type', 'Null %', 'Distinct', 'Min', 'Max', 'Mean', 'Outliers', 'Top / format'].map((h) => (
                        <th key={h} className="whitespace-nowrap px-3 py-2 text-left font-medium text-ink">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.columns.map((c) => (
                      <tr key={c.name} className="border-t border-black/5 text-ink-soft">
                        <td className="px-3 py-2 font-medium text-ink">{c.display}</td>
                        <td className="px-3 py-2">{c.type}</td>
                        <td className={`px-3 py-2 ${c.nullPct > 0 ? 'text-amber-700' : ''}`}>{c.nullPct}%</td>
                        <td className="px-3 py-2">{c.distinct}</td>
                        <td className="px-3 py-2">{c.min ?? ''}</td>
                        <td className="px-3 py-2">{c.max ?? ''}</td>
                        <td className="px-3 py-2">{c.mean ?? ''}</td>
                        <td className={`px-3 py-2 ${c.outliers ? 'text-amber-700' : ''}`}>{c.outliers ?? ''}</td>
                        <td className="px-3 py-2">{c.type === 'TEXT' ? (c.detectedFormat ? `${c.detectedFormat} (${c.formatMatchPct}%)` : c.topValues.slice(0, 2).map((t) => t.value).join(', ')) : ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-brand-light/50 px-4 py-2">
      <div className="text-lg font-bold text-ink">{value}</div>
      <div className="text-xs text-ink-soft">{label}</div>
    </div>
  );
}
