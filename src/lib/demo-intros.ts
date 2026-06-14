// Short explainers shown on each demo page: what it is, the use case, how to use it.
export interface DemoIntro { what: string; useCase: string; steps: string[] }

export const DEMO_INTROS: Record<string, DemoIntro> = {
  'doc-qa': {
    what: 'An AI assistant that answers questions about a document you upload, with answers grounded strictly in that file.',
    useCase: 'Quickly find answers buried in long PDFs, policies, contracts, or reports without reading them end to end.',
    steps: ['Upload a text file (or a PDF/image with a cloud backend).', 'Optionally pick an answer language.', 'Ask a question in plain language.', 'Read the grounded answer and ask follow-ups.'],
  },
  extract: {
    what: 'Turns an unstructured document (invoice, receipt, résumé, contract, business card) into clean, structured JSON.',
    useCase: 'Automate data entry — pull fields and line items out of documents instead of re-keying by hand.',
    steps: ['Choose the document type.', 'Upload a text file (or a PDF/image with a cloud backend).', 'Review the extracted fields, line items, and summary.', 'Download the JSON.'],
  },
  'data-chat': {
    what: 'Ask questions about a CSV in plain English; the model writes SQL, runs it on an in-memory database, and shows a results table and chart.',
    useCase: 'Let non-technical users explore a dataset and get answers and charts without writing SQL.',
    steps: ['Load a sample dataset or upload a CSV.', "Type a question (e.g. 'total revenue by region').", 'Review the generated SQL, the results table, and the chart.'],
  },
  'ask-articles': {
    what: 'A retrieval-augmented (RAG) assistant that answers using only a bundled set of sample articles, with citations.',
    useCase: 'Get trustworthy, source-backed answers from a known body of content instead of a chatbot that can hallucinate.',
    steps: ['Type a question about RAG, AI agents, or graph databases.', 'Read the grounded answer.', 'Follow the citation links to the source articles.'],
  },
  eda: {
    what: 'Instant exploratory data analysis: profiles every column of a CSV and generates charts plus an AI summary.',
    useCase: 'Understand a new dataset in seconds — distributions, nulls, ranges, and outliers — before building a pipeline.',
    steps: ['Load a sample dataset or upload a CSV.', 'Review the auto-generated charts and the AI narrative.', 'Scan the per-column profile table.'],
  },
  'data-quality': {
    what: 'Scans a CSV for missing values, duplicates, statistical outliers, and inconsistent formats, then scores its quality.',
    useCase: 'Check whether data is trustworthy before it feeds a report or model — turn "data readiness" into a score.',
    steps: ['Load a sample dataset or upload a CSV.', 'Review the overall and per-column quality scores.', 'Read the severity-rated issues and AI-prioritized fixes.'],
  },
  clean: {
    what: 'Cleans and reshapes a CSV from a plain-English instruction, shows a before/after preview, and lets you download the result.',
    useCase: 'Do quick data wrangling — trim, standardize, split, deduplicate, filter — without writing SQL or a script.',
    steps: ['Load a sample dataset or upload a CSV.', 'Describe the cleanup in plain English (or pick an example).', 'Review the before/after and download the cleaned CSV.'],
  },
  'data-dict': {
    what: 'Generates a data dictionary from a CSV — inferred column meanings, PII flags, and sensitivity ratings.',
    useCase: 'Bootstrap governance documentation and spot sensitive or PII columns for a data catalog or compliance review.',
    steps: ['Load a sample dataset or upload a CSV.', 'Review the inferred descriptions, PII flags, and sensitivity.', 'Download the Markdown dictionary.'],
  },
  'multimodal': {
    what: 'A real-time visual playground: hand the AI an image and it parses what it sees — describing the scene, detecting objects, reading text (OCR), extracting data from charts or receipts, or answering your questions about it.',
    useCase: 'Prototype multimodal features fast — OCR a receipt, read a chart, caption a photo, or triage images — without building a vision pipeline first. Images need a vision-capable backend (Ollama/Llava locally, or a cloud vision LLM).',
    steps: ['Pick a sample image or upload your own.', 'Tap a task: Describe, Detect objects, Read text, or Parse data.', 'Or type your own question with “Ask anything”.', 'Read the grounded result and try another task.'],
  },
};
