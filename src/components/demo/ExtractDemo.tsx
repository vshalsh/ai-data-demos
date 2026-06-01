'use client';

import { useMemo, useRef, useState } from 'react';
import { UploadIcon, DashboardIcon, CheckIcon } from '@/components/icons';
import { EXTRACT_TYPES } from '@/lib/extract-schemas';

interface ExtractResult {
  documentType: string;
  fields: { label: string; value: string }[];
  lineItems?: Record<string, string>[];
  summary?: string;
  notFound?: string[];
  name?: string;
}

export function ExtractDemo() {
  const [type, setType] = useState(EXTRACT_TYPES[0].key);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ExtractResult | null>(null);
  const [fileName, setFileName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const lineItemColumns = useMemo(() => {
    if (!result?.lineItems?.length) return [];
    const cols: string[] = [];
    for (const row of result.lineItems) for (const k of Object.keys(row)) if (!cols.includes(k)) cols.push(k);
    return cols;
  }, [result]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('type', type);
      const res = await fetch('/api/demo/extract', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Extraction failed.');
      setResult(data);
      setFileName(data.name || file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Extraction failed.');
    } finally {
      setBusy(false);
    }
  }

  function downloadJson() {
    if (!result) return;
    const payload: ExtractResult = { ...result };
    delete payload.name;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(fileName || 'extraction').replace(/\.[^.]+$/, '')}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      {/* Input panel */}
      <div className="card h-fit">
        <div className="flex items-center gap-2 text-brand-deep">
          <UploadIcon width={20} height={20} />
          <h2 className="font-semibold text-ink">1 · Upload &amp; choose type</h2>
        </div>
        <p className="mt-2 text-sm text-ink-soft">PDF, image (PNG/JPG/WebP), or text file. Max 10MB.</p>
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label className="label">Document type</label>
            <select value={type} onChange={(e) => setType(e.target.value)} className="input">
              {EXTRACT_TYPES.map((t) => (
                <option key={t.key} value={t.key}>{t.label}</option>
              ))}
            </select>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,image/*,.txt,.md,.markdown,.csv,.tsv,.json,.log,.yaml,.yml,.xml,.html,.htm,application/pdf,text/*"
            required
            className="input text-xs"
          />
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? 'Extracting…' : 'Extract data'}
          </button>
        </form>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <p className="mt-4 text-xs text-ink-soft">
          Files are processed in-memory and are not stored. The model extracts only what is present — it does not guess.
        </p>
      </div>

      {/* Result panel */}
      <div className="card flex min-h-[420px] flex-col">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-brand-deep">
            <DashboardIcon width={20} height={20} />
            <h2 className="font-semibold text-ink">2 · Extracted data</h2>
          </div>
          {result && (
            <button onClick={downloadJson} className="btn-outline px-3 py-1.5 text-xs">Download JSON</button>
          )}
        </div>

        {!result && !busy && (
          <div className="flex flex-1 flex-col items-center justify-center text-center text-ink-soft">
            <DashboardIcon width={40} height={40} />
            <p className="mt-3 max-w-xs text-sm">Upload a document and pick its type — extracted fields appear here as a clean table plus downloadable JSON.</p>
          </div>
        )}

        {busy && (
          <div className="flex flex-1 items-center justify-center text-sm text-ink-soft">Reading the document…</div>
        )}

        {result && (
          <div className="mt-4 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="flex items-center gap-1 font-medium text-ink"><CheckIcon width={16} height={16} /> {fileName}</span>
              <span className="chip">{result.documentType}</span>
            </div>
            {result.summary && <p className="text-sm text-ink-soft">{result.summary}</p>}

            {result.fields.length > 0 ? (
              <div className="overflow-hidden rounded-xl border border-black/10">
                <table className="w-full text-sm">
                  <tbody>
                    {result.fields.map((f, i) => (
                      <tr key={i} className="border-b border-black/5 last:border-0">
                        <th className="w-2/5 bg-brand-light/50 px-3 py-2 text-left align-top font-medium text-ink">{f.label}</th>
                        <td className="px-3 py-2 align-top text-ink-soft">{f.value || <span className="text-ink/30">—</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-ink-soft">No discrete fields were found in this document.</p>
            )}

            {result.lineItems && result.lineItems.length > 0 && (
              <div>
                <h3 className="mb-2 text-sm font-semibold text-ink">Line items</h3>
                <div className="overflow-x-auto rounded-xl border border-black/10">
                  <table className="w-full text-sm">
                    <thead className="bg-brand-light/50">
                      <tr>{lineItemColumns.map((c) => <th key={c} className="px-3 py-2 text-left font-medium text-ink">{c}</th>)}</tr>
                    </thead>
                    <tbody>
                      {result.lineItems.map((row, i) => (
                        <tr key={i} className="border-t border-black/5">
                          {lineItemColumns.map((c) => <td key={c} className="px-3 py-2 align-top text-ink-soft">{row[c] || ''}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {result.notFound && result.notFound.length > 0 && (
              <div className="text-xs text-ink-soft">
                <span className="font-medium text-ink">Not found in document:</span>{' '}
                {result.notFound.join(', ')}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
