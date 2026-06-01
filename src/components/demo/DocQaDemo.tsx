'use client';

import { useRef, useState } from 'react';
import { UploadIcon, MessageIcon, BrainIcon, CheckIcon } from '@/components/icons';
import { DEMO_LANGUAGES } from '@/lib/languages';

interface QA {
  question: string;
  answerHtml?: string;
  error?: string;
}

export function DocQaDemo() {
  const [docId, setDocId] = useState<string | null>(null);
  const [docName, setDocName] = useState<string>('');
  const [truncated, setTruncated] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [question, setQuestion] = useState('');
  const [language, setLanguage] = useState('English');
  const [asking, setAsking] = useState(false);
  const [thread, setThread] = useState<QA[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    setThread([]);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/demo/doc-qa/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      setDocId(data.id);
      setDocName(data.name);
      setTruncated(Boolean(data.truncated));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  }

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    const q = question.trim();
    if (!q || !docId) return;
    setAsking(true);
    const idx = thread.length;
    setThread((t) => [...t, { question: q }]);
    setQuestion('');
    try {
      const res = await fetch('/api/demo/doc-qa/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: docId, question: q, language }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed.');
      setThread((t) => t.map((item, i) => (i === idx ? { ...item, answerHtml: data.answerHtml } : item)));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Request failed.';
      setThread((t) => t.map((item, i) => (i === idx ? { ...item, error: msg } : item)));
    } finally {
      setAsking(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      {/* Upload panel */}
      <div className="card h-fit">
        <div className="flex items-center gap-2 text-brand-deep">
          <UploadIcon width={20} height={20} />
          <h2 className="font-semibold text-ink">1 · Upload a document</h2>
        </div>
        <p className="mt-2 text-sm text-ink-soft">PDF or text-based file (txt, md, csv, json, log, xml, html, yaml). Max 10MB.</p>
        <form onSubmit={handleUpload} className="mt-4 space-y-3">
          <input ref={fileRef} type="file" accept=".pdf,.txt,.md,.markdown,.csv,.tsv,.json,.log,.yaml,.yml,.xml,.html,.htm,application/pdf,text/*" required className="input text-xs" />
          <button type="submit" disabled={uploading} className="btn-primary w-full">
            {uploading ? 'Uploading…' : 'Upload'}
          </button>
        </form>
        {uploadError && <p className="mt-3 text-sm text-red-600">{uploadError}</p>}
        {docId && (
          <div className="mt-4 rounded-xl bg-brand-light/60 p-3 text-sm">
            <div className="flex items-center gap-2 font-medium text-ink"><CheckIcon width={16} height={16} /> {docName}</div>
            <p className="mt-1 text-xs text-ink-soft">Ready. Ask questions on the right.</p>
            {truncated && <p className="mt-1 text-xs text-amber-700">Note: large file truncated for analysis.</p>}
          </div>
        )}
      </div>

      {/* Q&A panel */}
      <div className="card flex min-h-[420px] flex-col">
        <div className="flex items-center gap-2 text-brand-deep">
          <BrainIcon width={20} height={20} />
          <h2 className="font-semibold text-ink">2 · Ask questions</h2>
        </div>

        <div className="mt-4 flex-1 space-y-4 overflow-y-auto">
          {thread.length === 0 && (
            <div className="flex h-full min-h-[200px] flex-col items-center justify-center text-center text-ink-soft">
              <MessageIcon width={40} height={40} />
              <p className="mt-3 max-w-xs text-sm">
                {docId ? 'Ask anything about your document — e.g. "Summarize the key points" or "What does section 2 say?"' : 'Upload a document to begin.'}
              </p>
            </div>
          )}
          {thread.map((qa, i) => (
            <div key={i} className="space-y-2">
              <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-tr-sm bg-accent px-4 py-2 text-sm text-white">{qa.question}</div>
              {qa.answerHtml && (
                <div
                  className="answer-html max-w-[92%] rounded-2xl rounded-tl-sm bg-brand-light px-4 py-3 text-sm text-ink"
                  dangerouslySetInnerHTML={{ __html: qa.answerHtml }}
                />
              )}
              {qa.error && <div className="w-fit max-w-[90%] rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-600">{qa.error}</div>}
              {!qa.answerHtml && !qa.error && <div className="w-fit rounded-2xl bg-brand-light px-4 py-2 text-sm text-ink-soft">Thinking…</div>}
            </div>
          ))}
        </div>

        <form onSubmit={handleAsk} className="mt-4 border-t border-black/5 pt-4">
          <div className="mb-2 flex items-center gap-2">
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
            <span className="text-xs text-ink-soft">(default English)</span>
          </div>
          <div className="flex gap-2">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={docId ? 'Ask a question about the document…' : 'Upload a document first'}
              disabled={!docId || asking}
              className="input flex-1"
            />
            <button type="submit" disabled={!docId || asking || !question.trim()} className="btn-primary">
              {asking ? '…' : 'Ask'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
