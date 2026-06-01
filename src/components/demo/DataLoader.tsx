'use client';

import { useRef, useState } from 'react';
import { UploadIcon } from '@/components/icons';
import { SAMPLE_DATASETS } from '@/lib/sample-data';

// Shared loader: pick a built-in sample or upload a CSV, POST to `endpoint`,
// and hand the parsed JSON to onResult. The parent owns rendering the result.
export function DataLoader({
  endpoint,
  onResult,
  onBusyChange,
  buttonLabel = 'Upload CSV',
  hint = 'Try a sample, or upload your own CSV (max 8MB).',
}: {
  endpoint: string;
  onResult: (data: unknown) => void;
  onBusyChange?: (busy: boolean) => void;
  buttonLabel?: string;
  hint?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  async function post(init: RequestInit) {
    setLoading(true); setError(''); onBusyChange?.(true);
    try {
      const res = await fetch(endpoint, init);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed.');
      onResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setLoading(false); onBusyChange?.(false);
    }
  }

  return (
    <div className="card h-fit">
      <div className="flex items-center gap-2 text-brand-deep">
        <UploadIcon width={20} height={20} />
        <h2 className="font-semibold text-ink">Load data</h2>
      </div>
      <p className="mt-2 text-sm text-ink-soft">{hint}</p>
      <div className="mt-3 space-y-2">
        {SAMPLE_DATASETS.map((s) => (
          <button
            key={s.key}
            onClick={() => post({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sample: s.key }) })}
            disabled={loading}
            className="btn-outline w-full justify-start text-left text-sm"
          >
            <span className="font-semibold">{s.label}</span>
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => { e.preventDefault(); const f = fileRef.current?.files?.[0]; if (!f) return; const fd = new FormData(); fd.append('file', f); post({ method: 'POST', body: fd }); }}
        className="mt-4 space-y-2 border-t border-black/5 pt-4"
      >
        <input ref={fileRef} type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" className="input text-xs" />
        <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Working…' : buttonLabel}</button>
      </form>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </div>
  );
}
