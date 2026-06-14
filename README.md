# AI Data Demos

A hub of **working, open-source AI + data demos** in one Next.js app. Each demo is a
focused, practical tool — natural-language analytics, data profiling and quality,
cleaning, governance, document intelligence, and grounded RAG.

**LLM-agnostic by design.** Everything runs on a **local [Ollama](https://ollama.com)
model with no API key** by default, or on any cloud LLM (Google Gemini) if you prefer.
Your data is processed **in memory** and is never stored.

> These are reference implementations for evaluation and learning — provided **as is**,
> without warranty. Don't upload confidential, regulated, or real personal data.

👉 Live, hosted versions of these demos and articles on Data & AI are at
**[vishalsharma.ai](https://vishalsharma.ai)** — my personal site. It's also where I
write about RAG, agentic AI, data architecture, and AI/data readiness, and showcase
the same tools running end-to-end. The code here is the open-source, bring-your-own-LLM
edition of those demos.

## The demos

| Route | Demo | What it does | Needs a model? |
|---|---|---|---|
| `/multimodal` | **Multimodal Playground** | Image → describe, detect objects, read text (OCR), parse a chart/table, or ask — start instantly with a sample | Yes (vision model) |
| `/talk-to-data` | **Talk to Your Data** | NL question → read-only SQL → table + chart (in-memory SQLite) | Yes |
| `/eda` | **Auto-EDA Dashboard** | Column profiling + auto charts + AI narrative | Charts/profile: no · narrative: optional |
| `/data-quality` | **Data Quality Scorecard** | Missing/duplicate/outlier/format checks → score | Checks: no · summary: optional |
| `/clean` | **CSV Cleaner & Transformer** | Plain-English cleanup → preview → download | Yes |
| `/data-dict` | **Data Dictionary Generator** | Column meanings + PII flags + sensitivity → Markdown | Yes |
| `/extract` | **Structured Extraction** | Document → clean JSON (fields + line items) | Yes (PDF/image need cloud) |
| `/doc-qa` | **Document Q&A** | Answers grounded strictly in your document | Yes (PDF/image need cloud) |
| `/ask-articles` | **Chat with the Articles** | Grounded RAG over bundled sample docs, with citations | Yes |

The pure-computation parts (profiling, quality checks, SQL execution) run with **no model
at all**; the model is only used for natural language → SQL, summaries, and extraction.

## Quick start

```bash
npm install
cp .env.example .env.local
```

### Option A — local, no API key (Ollama)
```bash
# install https://ollama.com, then:
ollama pull llama3.1        # text demos
ollama pull llava           # vision demos (Multimodal Playground, image inputs)
npm run dev                 # http://localhost:3000
```
The Multimodal Playground (and any image input) uses a **vision model**; set
`OLLAMA_VISION_MODEL` if you prefer another (e.g. `llama3.2-vision`). PDF input still
needs the cloud backend below.

### Option B — cloud (Google Gemini)
Set in `.env.local` (required for PDF inputs, and an easy option for all image tasks):
```env
LLM_PROVIDER=gemini
GEMINI_API_KEY=your-key-here
GEMINI_MODEL=gemini-flash-latest
```
```bash
npm run dev
```

> Never commit `.env.local` or real keys — only `.env.example` (empty placeholders) is tracked.

## How it works

```
CSV ─▶ in-memory SQLite (sql.js/WASM)          ┌── Ollama (local, no key)   default
prompt ─▶ LLM ──▶ JSON/SQL/answer ──▶ render    └── Google Gemini (cloud)    optional
```

- `src/lib/llm.ts` — the LLM-agnostic client (Ollama default, Gemini optional; multimodal gated to cloud)
- `src/lib/csv.ts` — CSV parsing, type inference, in-memory SQLite table, **read-only SQL guard**
- `src/lib/profile.ts` — column statistics (nulls, distinct, min/max/mean/stddev, IQR outliers, format detection)
- `src/lib/article-rag.ts` — bundled sample corpus + keyword retrieval for the RAG demo
- `src/app/<demo>` + `src/app/api/demo/*` — each demo's page and endpoints

## Safety

- Only read-only `SELECT` queries execute; the SQLite database is in-memory and sandboxed (no file/network access).
- Uploaded data lives in memory and expires after an hour.
- LLM/API keys (if used) stay server-side and are read from `.env.local`.

## License

MIT © Vishal Sharma · [vishalsharma.ai](https://vishalsharma.ai)
