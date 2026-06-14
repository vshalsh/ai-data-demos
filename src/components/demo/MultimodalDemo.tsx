'use client';

import { useRef, useState } from 'react';
import { UploadIcon, VisionIcon, CheckIcon } from '@/components/icons';
import { DEMO_LANGUAGES } from '@/lib/languages';
import { PLAYGROUND_MODES } from '@/lib/multimodal-modes';

interface Result {
  modeLabel: string;
  question?: string;
  answerHtml?: string;
  error?: string;
}

const SAMPLES = [
  { label: 'Receipt', url: '/samples/multimodal/receipt.png', hint: 'try “Read text” or “Parse data”' },
  { label: 'Bar chart', url: '/samples/multimodal/chart.png', hint: 'try “Parse data / chart”' },
  { label: 'Scene', url: '/samples/multimodal/scene.png', hint: 'try “Describe” or “Detect objects”' },
];

export function MultimodalDemo() {
  const [imageId, setImageId] = useState<string | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [imageName, setImageName] = useState<string>('');
  const [busy, setBusy] = useState(false); // uploading or analyzing
  const [uploadError, setUploadError] = useState('');
  const [language, setLanguage] = useState('English');
  const [question, setQuestion] = useState('');
  const [results, setResults] = useState<Result[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  async function uploadBlob(blob: Blob, name: string, previewUrl: string) {
    setBusy(true);
    setUploadError('');
    setResults([]);
    try {
      const fd = new FormData();
      fd.append('file', blob, name);
      const res = await fetch('/api/demo/multimodal/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      setImageId(data.id);
      setImageName(data.name || name);
      setPreview(previewUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
      setImageId(null);
    } finally {
      setBusy(false);
    }
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadBlob(file, file.name, URL.createObjectURL(file));
  }

  async function handleSample(url: string, label: string) {
    try {
      setBusy(true);
      const res = await fetch(url);
      const blob = await res.blob();
      await uploadBlob(blob, url.split('/').pop() || `${label}.png`, url);
    } catch {
      setUploadError('Could not load the sample image.');
      setBusy(false);
    }
  }

  async function run(modeKey: string, modeLabel: string, freeform: boolean) {
    if (!imageId || busy) return;
    const q = freeform ? question.trim() : '';
    if (freeform && !q) return;
    setBusy(true);
    const idx = results.length;
    setResults((r) => [...r, { modeLabel, question: q || undefined }]);
    if (freeform) setQuestion('');
    try {
      const res = await fetch('/api/demo/multimodal/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: imageId, mode: modeKey, question: q, language }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed.');
      setResults((r) => r.map((item, i) => (i === idx ? { ...item, answerHtml: data.answerHtml } : item)));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Analysis failed.';
      setResults((r) => r.map((item, i) => (i === idx ? { ...item, error: msg } : item)));
    } finally {
      setBusy(false);
    }
  }

  const freeMode = PLAYGROUND_MODES.find((m) => m.freeform);
  const presetModes = PLAYGROUND_MODES.filter((m) => !m.freeform);

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      {/* Image source panel */}
      <div className="card h-fit">
        <div className="flex items-center gap-2 text-brand-deep">
          <UploadIcon width={20} height={20} />
          <h2 className="font-semibold text-ink">1 · Pick or upload an image</h2>
        </div>
        <p className="mt-2 text-sm text-ink-soft">Start instantly with a sample, or upload your own (PNG, JPG, WebP, GIF · max 8MB).</p>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {SAMPLES.map((s) => (
            <button
              key={s.url}
              type="button"
              onClick={() => handleSample(s.url, s.label)}
              disabled={busy}
              title={s.hint}
              className="group overflow-hidden rounded-xl border border-black/10 bg-white transition hover:border-brand disabled:opacity-50"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.url} alt={s.label} className="h-20 w-full object-cover" />
              <span className="block py-1 text-center text-xs font-medium text-ink-soft group-hover:text-brand-deep">{s.label}</span>
            </button>
          ))}
        </div>

        <form className="mt-4">
          <label className="btn-ghost w-full cursor-pointer justify-center border border-dashed border-ink/20 text-sm">
            <UploadIcon width={16} height={16} /> Upload an image
            <input ref={fileRef} onChange={handleFile} type="file" accept="image/png,image/jpeg,image/webp,image/gif,.png,.jpg,.jpeg,.webp,.gif" className="hidden" />
          </label>
        </form>
        {uploadError && <p className="mt-3 text-sm text-red-600">{uploadError}</p>}

        {preview && (
          <div className="mt-4">
            <div className="overflow-hidden rounded-xl border border-black/10 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt={imageName} className="max-h-64 w-full object-contain" />
            </div>
            {imageId && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-soft">
                <CheckIcon width={14} height={14} /> {imageName} — ready to analyze
              </p>
            )}
          </div>
        )}

        <div className="mt-4 flex items-center gap-2 border-t border-black/5 pt-3">
          <label className="text-xs font-medium text-ink-soft">Answer language</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="rounded-lg border border-ink/15 bg-white px-2 py-1 text-xs text-ink outline-none focus:border-brand"
            aria-label="Answer language"
          >
            {DEMO_LANGUAGES.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Task + results panel */}
      <div className="card flex min-h-[460px] flex-col">
        <div className="flex items-center gap-2 text-brand-deep">
          <VisionIcon width={20} height={20} />
          <h2 className="font-semibold text-ink">2 · Run a visual task</h2>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {presetModes.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => run(m.key, m.label, false)}
              disabled={!imageId || busy}
              className="rounded-full border border-brand/30 bg-brand-light px-3 py-1.5 text-sm font-medium text-brand-deep transition hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {m.label}
            </button>
          ))}
        </div>

        {freeMode && (
          <form
            onSubmit={(e) => { e.preventDefault(); run(freeMode.key, freeMode.label, true); }}
            className="mt-3 flex gap-2"
          >
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={imageId ? 'Ask anything about the image…' : 'Pick an image first'}
              disabled={!imageId || busy}
              className="input flex-1"
            />
            <button type="submit" disabled={!imageId || busy || !question.trim()} className="btn-primary">Ask</button>
          </form>
        )}

        <div className="mt-5 flex-1 space-y-4 overflow-y-auto">
          {results.length === 0 && (
            <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center text-ink-soft">
              <VisionIcon width={42} height={42} />
              <p className="mt-3 max-w-xs text-sm">
                {imageId
                  ? 'Tap a task above — Describe, Detect objects, Read text, Parse data — or ask your own question.'
                  : 'Pick a sample image or upload one to begin.'}
              </p>
            </div>
          )}
          {results.map((r, i) => (
            <div key={i} className="space-y-2">
              <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-tr-sm bg-accent px-4 py-2 text-sm text-white">
                {r.question ? r.question : r.modeLabel}
              </div>
              {r.answerHtml && (
                <div
                  className="answer-html max-w-[94%] rounded-2xl rounded-tl-sm bg-brand-light px-4 py-3 text-sm text-ink"
                  dangerouslySetInnerHTML={{ __html: r.answerHtml }}
                />
              )}
              {r.error && <div className="w-fit max-w-[90%] rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-600">{r.error}</div>}
              {!r.answerHtml && !r.error && <div className="w-fit rounded-2xl bg-brand-light px-4 py-2 text-sm text-ink-soft">Analyzing…</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
