import Link from 'next/link';
import { Icon, ArrowRightIcon } from '@/components/icons';
import { llmInfo } from '@/lib/llm';

export const dynamic = 'force-dynamic';

const DEMOS = [
  { href: '/multimodal', icon: 'vision', title: 'Multimodal Playground', desc: 'Drop in an image → describe, detect objects, OCR, parse charts, or ask.' },
  { href: '/talk-to-data', icon: 'pipeline', title: 'Talk to Your Data', desc: 'Ask a CSV in plain English → SQL → table + chart.' },
  { href: '/eda', icon: 'dashboard', title: 'Auto-EDA Dashboard', desc: 'Instant profiling, charts, and an AI summary of a CSV.' },
  { href: '/data-quality', icon: 'shield', title: 'Data Quality Scorecard', desc: 'Missing values, duplicates, outliers, format issues → score.' },
  { href: '/clean', icon: 'automation', title: 'CSV Cleaner & Transformer', desc: 'Describe a cleanup in English → preview → download.' },
  { href: '/data-dict', icon: 'dictionary', title: 'Data Dictionary Generator', desc: 'Column meanings, PII flags, sensitivity → Markdown.' },
  { href: '/extract', icon: 'dashboard', title: 'Structured Extraction', desc: 'Document → clean JSON (fields + line items).' },
  { href: '/doc-qa', icon: 'brain', title: 'Document Q&A', desc: 'Ask questions answered strictly from your document.' },
  { href: '/ask-articles', icon: 'message', title: 'Chat with the Articles', desc: 'Grounded RAG over sample docs, with citations.' },
];

export default function Home() {
  return (
    <main className="container-app py-12">
      <div className="max-w-2xl">
        <span className="chip">Open source · LLM-agnostic</span>
        <h1 className="mt-3 text-3xl font-extrabold text-ink sm:text-4xl">AI Data Demos</h1>
        <p className="mt-3 text-ink-soft">
          A hub of working AI + data demos — natural-language analytics, data profiling and quality, cleaning,
          governance, document intelligence, and grounded RAG. Every demo runs on a <strong>local Ollama model with
          no API key</strong> by default, or any cloud LLM. Your data is processed in memory and never stored.
        </p>
        <p className="mt-2 text-xs text-ink-soft">Current backend: {llmInfo()}</p>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {DEMOS.map((d) => (
          <Link key={d.href} href={d.href} className="group">
            <div className="card flex h-full flex-col transition group-hover:shadow-soft">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand-deep">
                <Icon name={d.icon} width={24} height={24} />
              </div>
              <h2 className="mt-4 font-semibold text-ink">{d.title}</h2>
              <p className="mt-2 flex-1 text-sm text-ink-soft">{d.desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-deep">Open <ArrowRightIcon width={16} height={16} /></span>
            </div>
          </Link>
        ))}
      </div>

      <footer className="mt-14 border-t border-black/5 pt-6 text-sm text-ink-soft">
        Built by Vishal Sharma — visit <a href="https://vishalsharma.ai" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-deep hover:underline">vishalsharma.ai</a> for my personal site,
        hosted live versions of these demos, and articles on Data &amp; AI. · MIT licensed.
      </footer>
    </main>
  );
}
