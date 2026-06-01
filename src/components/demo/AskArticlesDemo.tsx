'use client';

import { useState } from 'react';
import { MessageIcon, ArticleIcon, ArrowRightIcon } from '@/components/icons';

interface Source { title: string; slug: string; url: string }
interface Turn { question: string; answerHtml?: string; sources?: Source[]; error?: string }

const SUGGESTIONS = [
  'Why do RAG systems fail in production?',
  'How should I evaluate LLM output for hallucination?',
  'What makes an AI agent design effective?',
  'When should I use a graph database?',
];

export function AskArticlesDemo() {
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [thread, setThread] = useState<Turn[]>([]);

  async function send(q: string) {
    const query = q.trim();
    if (!query || asking) return;
    setAsking(true);
    const idx = thread.length;
    setThread((t) => [...t, { question: query }]);
    setQuestion('');
    try {
      const res = await fetch('/api/demo/ask-articles', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: query }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed.');
      setThread((t) => t.map((item, i) => (i === idx ? { ...item, answerHtml: data.answerHtml, sources: data.sources } : item)));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Request failed.';
      setThread((t) => t.map((item, i) => (i === idx ? { ...item, error: msg } : item)));
    } finally { setAsking(false); }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="card flex min-h-[460px] flex-col">
        <div className="flex items-center gap-2 text-brand-deep">
          <ArticleIcon width={20} height={20} />
          <h2 className="font-semibold text-ink">Ask about Vishal&apos;s writing</h2>
        </div>

        <div className="mt-4 flex-1 space-y-4 overflow-y-auto">
          {thread.length === 0 && (
            <div className="text-center text-ink-soft">
              <MessageIcon width={40} height={40} />
              <p className="mx-auto mt-3 max-w-md text-sm">Answers are grounded strictly in the published articles and cite their sources. Try one:</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)} className="chip hover:bg-brand-light/80">{s}</button>
                ))}
              </div>
            </div>
          )}
          {thread.map((turn, i) => (
            <div key={i} className="space-y-2">
              <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-tr-sm bg-accent px-4 py-2 text-sm text-white">{turn.question}</div>
              {turn.answerHtml && (
                <div className="max-w-[95%] space-y-3 rounded-2xl rounded-tl-sm bg-brand-light px-4 py-3 text-sm text-ink">
                  <div className="answer-html" dangerouslySetInnerHTML={{ __html: turn.answerHtml }} />
                  {turn.sources && turn.sources.length > 0 && (
                    <div className="border-t border-black/10 pt-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Sources</p>
                      <ul className="mt-1 space-y-1">
                        {turn.sources.map((s) => (
                          <li key={s.slug}>
                            <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-brand-deep hover:underline">
                              {s.title} <ArrowRightIcon width={13} height={13} />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
              {turn.error && <div className="w-fit rounded-2xl bg-red-50 px-4 py-2 text-sm text-red-600">{turn.error}</div>}
              {!turn.answerHtml && !turn.error && <div className="w-fit rounded-2xl bg-brand-light px-4 py-2 text-sm text-ink-soft">Searching the articles…</div>}
            </div>
          ))}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); send(question); }} className="mt-4 flex gap-2 border-t border-black/5 pt-4">
          <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask a question about the articles…" disabled={asking} className="input flex-1" />
          <button type="submit" disabled={asking || !question.trim()} className="btn-primary">{asking ? '…' : 'Ask'}</button>
        </form>
      </div>
    </div>
  );
}
