'use client';

import { useState } from 'react';
import { DataLoader } from '@/components/demo/DataLoader';
import { AutomationIcon, CheckIcon } from '@/components/icons';

interface ColumnMeta { name: string; display: string; type: string }
interface LoadResult { id: string; name: string; rowCount: number; columns: ColumnMeta[]; sample: Record<string, string | number | null>[] }
interface TxResult { sql: string; explanation: string; columns: string[]; rows: Record<string, string | number | null>[]; rowCount: number; truncated?: boolean }

const EXAMPLES = [
  'Standardize all text to title case and trim whitespace',
  'Remove duplicate rows',
  'Keep only rows where revenue is greater than 30000',
  'Split full name into first_name and last_name',
];

function toCsv(columns: string[], rows: Record<string, string | number | null>[]): string {
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [columns.map(esc).join(','), ...rows.map((r) => columns.map((c) => esc(r[c])).join(','))].join('\n');
}

export function CleanerDemo() {
  const [dataset, setDataset] = useState<LoadResult | null>(null);
  const [instruction, setInstruction] = useState('');
  const [busy, setBusy] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<TxResult | null>(null);

  async function transform(text: string) {
    const ins = text.trim();
    if (!ins || !dataset) return;
    setWorking(true); setError(''); setResult(null);
    try {
      const res = await fetch('/api/demo/clean/transform', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: dataset.id, instruction: ins }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Transformation failed.');
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transformation failed.');
    } finally { setWorking(false); }
  }

  function download() {
    if (!result) return;
    const csv = toCsv(result.columns, result.rows);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `cleaned-${(dataset?.name || 'data').replace(/\.[^.]+$/, '')}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <DataLoader endpoint="/api/demo/clean/load" buttonLabel="Load CSV" onBusyChange={setBusy} onResult={(d) => { setDataset(d as LoadResult); setResult(null); setError(''); }} />

      <div className="card flex min-h-[460px] flex-col">
        <div className="flex items-center gap-2 text-brand-deep">
          <AutomationIcon width={20} height={20} />
          <h2 className="font-semibold text-ink">Describe the transformation</h2>
        </div>

        {!dataset && !busy && <p className="mt-4 text-sm text-ink-soft">Load a dataset on the left to begin.</p>}
        {busy && <p className="mt-4 text-sm text-ink-soft">Loading dataset…</p>}

        {dataset && (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl bg-brand-light/60 p-3 text-sm">
              <div className="flex items-center gap-2 font-medium text-ink"><CheckIcon width={16} height={16} /> {dataset.name}</div>
              <p className="mt-1 text-xs text-ink-soft">{dataset.rowCount} rows · {dataset.columns.map((c) => c.display).join(', ')}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((e) => (
                <button key={e} onClick={() => { setInstruction(e); transform(e); }} disabled={working} className="chip hover:bg-brand-light/80">{e}</button>
              ))}
            </div>

            <form onSubmit={(e) => { e.preventDefault(); transform(instruction); }} className="flex gap-2">
              <input value={instruction} onChange={(e) => setInstruction(e.target.value)} placeholder="e.g. trim whitespace, standardize dates to ISO, dedupe by email" disabled={working} className="input flex-1" />
              <button type="submit" disabled={working || !instruction.trim()} className="btn-primary">{working ? '…' : 'Transform'}</button>
            </form>

            {error && <p className="text-sm text-red-600">{error}</p>}

            {result && (
              <div className="space-y-3">
                {result.explanation && <p className="text-sm text-ink">{result.explanation}</p>}
                <details className="rounded-lg border border-black/10 bg-accent/95 text-xs text-gray-100">
                  <summary className="cursor-pointer px-3 py-2 font-medium text-gray-300">Generated SQL</summary>
                  <pre className="overflow-x-auto px-3 pb-3"><code>{result.sql}</code></pre>
                </details>

                <div className="flex items-center justify-between">
                  <p className="text-sm text-ink-soft">{result.rowCount.toLocaleString()} rows after transform{result.truncated ? ' (showing first 200)' : ''}</p>
                  <button onClick={download} className="btn-outline px-3 py-1.5 text-xs">Download cleaned CSV</button>
                </div>

                <div className="overflow-x-auto rounded-xl border border-black/10">
                  <table className="w-full text-sm">
                    <thead className="bg-brand-light/50">
                      <tr>{result.columns.map((c) => <th key={c} className="px-3 py-2 text-left font-medium text-ink">{c}</th>)}</tr>
                    </thead>
                    <tbody>
                      {result.rows.slice(0, 50).map((row, i) => (
                        <tr key={i} className="border-t border-black/5">
                          {result.columns.map((c) => <td key={c} className="px-3 py-2 align-top text-ink-soft">{row[c] === null ? '' : String(row[c])}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {result.rows.length > 50 && <p className="text-xs text-ink-soft">Preview shows 50 rows; download for all {result.rowCount.toLocaleString()}.</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
