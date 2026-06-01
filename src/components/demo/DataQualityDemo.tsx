'use client';

import { useState } from 'react';
import { DataLoader } from '@/components/demo/DataLoader';
import { ShieldIcon } from '@/components/icons';

type Severity = 'high' | 'medium' | 'low';
interface Issue { type: string; severity: Severity; detail: string }
interface ColumnQuality { name: string; display: string; type: string; score: number; issues: Issue[] }
interface DqResult {
  name: string; rowCount: number; overallScore: number; duplicateRows: number; totalIssues: number;
  columns: ColumnQuality[]; summary: string; recommendations: string[];
}

const SEV_TONE: Record<Severity, string> = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-amber-100 text-amber-800',
  low: 'bg-yellow-50 text-yellow-700',
};

function scoreTone(s: number) {
  if (s >= 85) return 'text-emerald-600';
  if (s >= 60) return 'text-amber-600';
  return 'text-red-600';
}

export function DataQualityDemo() {
  const [result, setResult] = useState<DqResult | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <DataLoader endpoint="/api/demo/data-quality" buttonLabel="Run quality scan" onBusyChange={setBusy} onResult={(d) => setResult(d as DqResult)} />

      <div className="card flex min-h-[460px] flex-col">
        <div className="flex items-center gap-2 text-brand-deep">
          <ShieldIcon width={20} height={20} />
          <h2 className="font-semibold text-ink">Quality scorecard</h2>
        </div>

        {!result && !busy && <div className="flex flex-1 items-center justify-center text-center text-sm text-ink-soft">Load a dataset to score its quality and surface issues with suggested fixes.</div>}
        {busy && <div className="flex flex-1 items-center justify-center text-sm text-ink-soft">Scanning for quality issues…</div>}

        {result && (
          <div className="mt-4 space-y-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full border-4 border-brand-light">
                <span className={`text-3xl font-extrabold ${scoreTone(result.overallScore)}`}>{result.overallScore}</span>
                <span className="text-[11px] text-ink-soft">/ 100</span>
              </div>
              <div className="text-sm text-ink-soft">
                <p><span className="font-semibold text-ink">{result.totalIssues}</span> issue{result.totalIssues === 1 ? '' : 's'} across {result.columns.length} columns</p>
                <p><span className="font-semibold text-ink">{result.duplicateRows}</span> duplicate row{result.duplicateRows === 1 ? '' : 's'} · {result.rowCount.toLocaleString()} rows total</p>
              </div>
            </div>

            {result.summary && (
              <div className="rounded-xl border border-brand/20 bg-brand-light/40 p-4 text-sm text-ink">
                <p>{result.summary}</p>
                {result.recommendations?.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-soft">
                    {result.recommendations.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                )}
              </div>
            )}

            <div>
              <h3 className="mb-2 text-sm font-semibold text-ink">By column</h3>
              <div className="space-y-2">
                {result.columns.map((c) => (
                  <div key={c.name} className="rounded-xl border border-black/10 p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-ink">{c.display} <span className="text-xs text-ink-soft">({c.type})</span></span>
                      <span className={`text-sm font-bold ${scoreTone(c.score)}`}>{c.score}</span>
                    </div>
                    {c.issues.length > 0 ? (
                      <ul className="mt-2 space-y-1">
                        {c.issues.map((iss, i) => (
                          <li key={i} className="flex items-center gap-2 text-xs text-ink-soft">
                            <span className={`rounded px-1.5 py-0.5 font-medium uppercase ${SEV_TONE[iss.severity]}`}>{iss.severity}</span>
                            <span className="font-medium text-ink">{iss.type}:</span> {iss.detail}
                          </li>
                        ))}
                      </ul>
                    ) : <p className="mt-1 text-xs text-emerald-600">No issues detected.</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
