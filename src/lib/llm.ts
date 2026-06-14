// LLM-agnostic client used by every demo.
// Default backend: a LOCAL Ollama model (no API key). Optional cloud: Google
// Gemini (set LLM_PROVIDER=gemini + GEMINI_API_KEY). PDF/image (multimodal)
// inputs require a vision-capable cloud backend; text inputs work on both.

const PROVIDER = (process.env.LLM_PROVIDER || 'ollama').toLowerCase();
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.1';
// A vision-capable local model is used for image inputs (multimodal). The text
// model above (e.g. llama3.1) cannot see images, so this is configured separately.
const OLLAMA_VISION_MODEL = process.env.OLLAMA_VISION_MODEL || 'llava';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-flash-latest';

export function isLlmConfigured(): boolean {
  if (PROVIDER === 'gemini') return Boolean(process.env.GEMINI_API_KEY);
  return true; // Ollama assumed reachable; call-time errors are surfaced.
}

export function llmInfo(): string {
  return PROVIDER === 'gemini' ? `Gemini (${GEMINI_MODEL})` : `Ollama (${OLLAMA_MODEL})`;
}

export interface DocPart { mimeType?: string; base64?: string; text?: string }
const isMultimodal = (d: DocPart) => Boolean(d.base64 && d.mimeType);

function stripFences(s: string): string {
  return s.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
}
function parseJson(raw: string): Record<string, unknown> {
  let s = stripFences(raw);
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a > 0 || b < s.length - 1) s = s.slice(a, b + 1);
  try { const o = JSON.parse(s); return o && typeof o === 'object' ? (o as Record<string, unknown>) : {}; }
  catch { throw new Error('The model did not return valid JSON. Try a smaller/clearer input or a different model.'); }
}

// --- low-level text/JSON call (works on Ollama or Gemini) ---
async function callText(prompt: string, opts: { json?: boolean; maxTokens?: number } = {}): Promise<string> {
  const { json = false, maxTokens = 1536 } = opts;
  if (PROVIDER === 'gemini') {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error('LLM_PROVIDER=gemini but GEMINI_API_KEY is not set.');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0, maxOutputTokens: maxTokens, thinkingConfig: { thinkingBudget: 0 }, ...(json ? { responseMimeType: 'application/json' } : {}) },
      }),
    });
    if (!res.ok) throw new Error(`Gemini request failed (${res.status}).`);
    const data = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    return (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('').trim();
  }
  let res: Response;
  try {
    res = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: OLLAMA_MODEL, prompt, stream: false, options: { temperature: 0 }, ...(json ? { format: 'json' } : {}) }),
    });
  } catch {
    throw new Error(`Could not reach Ollama at ${OLLAMA_URL}. Is it running? (\`ollama serve\` and \`ollama pull ${OLLAMA_MODEL}\`)`);
  }
  if (!res.ok) throw new Error(`Ollama request failed (${res.status}). Try \`ollama pull ${OLLAMA_MODEL}\`.`);
  const data = (await res.json()) as { response?: string };
  return (data.response || '').trim();
}

// --- multimodal (PDF/image) ---
// Cloud (Gemini) handles PDFs and images. Local Ollama handles IMAGES via a
// vision model (e.g. llava) by passing the base64 in the `images` array; Ollama
// cannot read PDFs, so PDF input still requires the cloud backend.
async function callMultimodal(system: string, doc: DocPart, user: string, json: boolean): Promise<string> {
  if (PROVIDER === 'gemini') {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error('LLM_PROVIDER=gemini but GEMINI_API_KEY is not set.');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: system }, { inline_data: { mime_type: doc.mimeType, data: doc.base64 } }, { text: user }] }],
        generationConfig: { temperature: 0, maxOutputTokens: 2048, thinkingConfig: { thinkingBudget: 0 }, ...(json ? { responseMimeType: 'application/json' } : {}) },
      }),
    });
    if (!res.ok) throw new Error(`Gemini request failed (${res.status}).`);
    const data = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    return (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('').trim();
  }

  // Ollama: images only (no PDF). Requires a vision model such as `llava`.
  if (doc.mimeType === 'application/pdf') {
    throw new Error('Local Ollama cannot read PDFs. Set LLM_PROVIDER=gemini with a key for PDF input, or use an image/text file.');
  }
  let res: Response;
  try {
    res = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_VISION_MODEL,
        prompt: `${system}\n\n${user}`,
        images: doc.base64 ? [doc.base64] : [],
        stream: false,
        options: { temperature: 0 },
        ...(json ? { format: 'json' } : {}),
      }),
    });
  } catch {
    throw new Error(`Could not reach Ollama at ${OLLAMA_URL}. Is it running? (\`ollama serve\` and \`ollama pull ${OLLAMA_VISION_MODEL}\`)`);
  }
  if (!res.ok) throw new Error(`Ollama vision request failed (${res.status}). Try \`ollama pull ${OLLAMA_VISION_MODEL}\`.`);
  const data = (await res.json()) as { response?: string };
  return (data.response || '').trim();
}

// ---------------- High-level task functions (same shapes as the hosted site) ----------------

export async function answerFromDocument(question: string, doc: DocPart, language = 'English'): Promise<string> {
  const notFound = language === 'English'
    ? 'I could not find that in the document.'
    : `I could not find that in the document. (Reply this sentence translated into ${language}.)`;
  const system =
    'You are a precise document assistant. Answer the user question using ONLY the information in the provided document. ' +
    `Write the entire answer in ${language}, regardless of the document's language. ` +
    'Format the answer in clean Markdown. ' +
    `If the answer is not present in the document, reply with: "${notFound}" Be concise.`;
  if (isMultimodal(doc)) return callMultimodal(system, doc, `QUESTION: ${question}`, false) || 'No answer was returned.';
  const prompt = `${system}\n\nDOCUMENT:\n${doc.text || ''}\n\nQUESTION: ${question}`;
  return (await callText(prompt, { maxTokens: 2048 })) || 'No answer was returned. Please try a different question.';
}

// Analyze an image with a task instruction (the multimodal playground).
// `question` is only used for the free-form "ask" mode. Returns Markdown.
export async function analyzeImage(instruction: string, image: { mimeType: string; base64: string }, question?: string, language = 'English'): Promise<string> {
  const system =
    'You are a precise visual analysis assistant. Look only at the provided image and respond to the task. ' +
    `Write the entire answer in ${language}. ` +
    'Ground every statement in what is actually visible — never invent details, text, or numbers that are not in the image. ' +
    'If something is unclear or not present, say so plainly. Format the answer in clean Markdown (short paragraphs, lists, or a table where it helps).';
  const task = question?.trim() ? `${instruction}\n\nUSER QUESTION: ${question.trim()}` : instruction;
  return (await callMultimodal(system, { mimeType: image.mimeType, base64: image.base64 }, `TASK: ${task}`, false))
    || 'No response was returned. Please try a different image or task.';
}

export interface ExtractResult {
  documentType: string;
  fields: { label: string; value: string }[];
  lineItems?: Record<string, string>[];
  summary?: string;
  notFound?: string[];
}
export async function extractStructured(doc: DocPart, type: { label: string; fields: string[]; lineItems?: string[]; hint?: string }): Promise<ExtractResult> {
  const wanted = type.fields.length ? `Look for these target fields (include only the ones actually present): ${type.fields.join(', ')}.` : '';
  const li = type.lineItems?.length
    ? `If the document contains repeated tabular rows, extract them into "lineItems" as objects with keys: ${type.lineItems.join(', ')}.`
    : 'Only include "lineItems" if the document clearly contains a repeating table.';
  const system =
    `You are a precise data-extraction engine. Extract structured information from the provided ${type.label} document. ${type.hint || ''} ${wanted} ` +
    'Return ONLY one JSON object: {"documentType": string, "fields": [{"label": string, "value": string}], "lineItems": [object], "summary": string, "notFound": [string]}. ' +
    `Put single facts in "fields" as flat label/value pairs (string values). ${li} "summary" is one short sentence. List requested-but-absent fields in "notFound". Never invent values.`;
  const raw = isMultimodal(doc)
    ? await callMultimodal(system, doc, 'Extract the structured data now as JSON.', true)
    : await callText(`${system}\n\nDOCUMENT:\n${doc.text || ''}\n\nExtract the structured data now as JSON.`, { json: true, maxTokens: 2048 });
  const obj = parseJson(raw);
  const fields = (Array.isArray(obj.fields) ? obj.fields : []).map((f) => {
    const o = (f && typeof f === 'object' ? f : {}) as Record<string, unknown>;
    return { label: String(o.label ?? ''), value: String(o.value ?? '') };
  }).filter((f) => f.label || f.value);
  const lineItems = (Array.isArray(obj.lineItems) ? obj.lineItems : []).filter((r) => r && typeof r === 'object').map((r) => {
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(r as Record<string, unknown>)) out[k] = v == null ? '' : String(typeof v === 'object' ? JSON.stringify(v) : v);
    return out;
  });
  const notFound = Array.isArray(obj.notFound) ? obj.notFound.map((s) => String(s)) : [];
  return {
    documentType: String(obj.documentType ?? type.label),
    fields,
    lineItems: lineItems.length ? lineItems : undefined,
    summary: obj.summary ? String(obj.summary) : undefined,
    notFound: notFound.length ? notFound : undefined,
  };
}

export interface SqlPlan { sql: string; explanation: string; chartType: 'bar' | 'line' | 'none'; labelColumn?: string; valueColumn?: string }
export async function generateSql(question: string, schema: { name: string; type: string; display: string }[], sampleRows: Record<string, unknown>[]): Promise<SqlPlan> {
  const cols = schema.map((c) => `"${c.name}" (${c.type}, from "${c.display}")`).join(', ');
  const prompt =
    'You are a SQLite expert. Convert the user question into a single read-only SQLite SELECT over a table named `data`. ' +
    `Columns: ${cols}. Sample rows: ${JSON.stringify(sampleRows.slice(0, 3))}. ` +
    'Use ONLY table `data` and the listed columns; exactly one SELECT (leading WITH allowed); never modify data; quote identifiers with double quotes; add a sensible LIMIT (<=100) unless aggregating. ' +
    'Choose a chart: "bar" for category comparisons, "line" for trends, else "none"; set labelColumn and valueColumn (columns in the SELECT output) when charting. ' +
    'Return ONLY JSON: {"sql": string, "explanation": string, "chartType": "bar"|"line"|"none", "labelColumn": string, "valueColumn": string}. ' +
    `Question: ${question}`;
  const obj = await parseJson(await callText(prompt, { json: true, maxTokens: 1024 }));
  const chartType = obj.chartType === 'bar' || obj.chartType === 'line' ? obj.chartType : 'none';
  return { sql: String(obj.sql ?? ''), explanation: String(obj.explanation ?? ''), chartType, labelColumn: obj.labelColumn ? String(obj.labelColumn) : undefined, valueColumn: obj.valueColumn ? String(obj.valueColumn) : undefined };
}

export async function planTransform(instruction: string, schema: { name: string; type: string; display: string }[], sampleRows: Record<string, unknown>[]): Promise<{ sql: string; explanation: string }> {
  const cols = schema.map((c) => `"${c.name}" (${c.type})`).join(', ');
  const prompt =
    'You are a SQLite expert performing data cleaning. Source table `data` with columns: ' +
    `${cols}. Sample rows: ${JSON.stringify(sampleRows.slice(0, 3))}. ` +
    `Write a SINGLE read-only SQLite SELECT over \`data\` implementing: "${instruction}". ` +
    'You may rename with AS, derive columns, CAST, TRIM/LOWER/UPPER, substr/instr, REPLACE, WHERE, DISTINCT/GROUP BY. Quote identifiers; one statement; never modify data. ' +
    'Return ONLY JSON: {"sql": string, "explanation": string}.';
  const obj = await parseJson(await callText(prompt, { json: true, maxTokens: 1024 }));
  return { sql: String(obj.sql ?? ''), explanation: String(obj.explanation ?? '') };
}

export async function narrateInsights(context: string): Promise<{ headline: string; insights: string[] }> {
  const prompt =
    'You are a senior data analyst. Given this dataset profile, write a brief executive narrative grounded in the numbers. ' +
    'Return ONLY JSON: {"headline": string, "insights": string[] (3-6 short observations)}.\n\n' + context;
  const obj = await parseJson(await callText(prompt, { json: true, maxTokens: 1024 }));
  return { headline: String(obj.headline ?? ''), insights: Array.isArray(obj.insights) ? obj.insights.map((s) => String(s)).slice(0, 8) : [] };
}

export async function summarizeQuality(context: string): Promise<{ summary: string; recommendations: string[] }> {
  const prompt =
    'You are a data quality expert. Given these stats and detected issues, summarize quality and prioritize fixes. ' +
    'Return ONLY JSON: {"summary": string, "recommendations": string[] (3-7 actionable items)}.\n\n' + context;
  const obj = await parseJson(await callText(prompt, { json: true, maxTokens: 1024 }));
  return { summary: String(obj.summary ?? ''), recommendations: Array.isArray(obj.recommendations) ? obj.recommendations.map((s) => String(s)).slice(0, 8) : [] };
}

export interface ColumnDoc { name: string; businessName: string; description: string; pii: boolean; sensitivity: 'none' | 'low' | 'medium' | 'high' }
export async function describeDataColumns(context: string): Promise<ColumnDoc[]> {
  const prompt =
    'You are a data governance expert creating a data dictionary. For each column infer business meaning, flag PII, and assign sensitivity (none/low/medium/high). Be conservative; do not invent columns. ' +
    'Return ONLY JSON: {"columns": [{"name": string, "businessName": string, "description": string, "pii": boolean, "sensitivity": "none"|"low"|"medium"|"high"}]}.\n\n' + context;
  const obj = await parseJson(await callText(prompt, { json: true, maxTokens: 2048 }));
  const levels = ['none', 'low', 'medium', 'high'];
  return (Array.isArray(obj.columns) ? obj.columns : []).map((c) => {
    const o = (c && typeof c === 'object' ? c : {}) as Record<string, unknown>;
    const sens = String(o.sensitivity ?? 'none');
    return { name: String(o.name ?? ''), businessName: String(o.businessName ?? ''), description: String(o.description ?? ''), pii: Boolean(o.pii), sensitivity: (levels.includes(sens) ? sens : 'none') as ColumnDoc['sensitivity'] };
  });
}

export interface ArticleAnswer { answerMarkdown: string; sources: number[] }
export async function answerFromArticles(question: string, context: { index: number; title: string; text: string }[]): Promise<ArticleAnswer> {
  const ctx = context.map((c) => `[${c.index}] "${c.title}"\n${c.text}`).join('\n\n---\n\n');
  const prompt =
    'Answer the question using ONLY the numbered excerpts below. Write clean Markdown and cite excerpts inline like [1], [2]. ' +
    'If the excerpts do not cover it, say so. Do not invent facts or sources. ' +
    'Return ONLY JSON: {"answerMarkdown": string, "sources": number[]}.\n\n' +
    `EXCERPTS:\n${ctx}\n\nQUESTION: ${question}`;
  const obj = await parseJson(await callText(prompt, { json: true, maxTokens: 1536 }));
  const sources = Array.isArray(obj.sources) ? obj.sources.map((n) => Number(n)).filter((n) => Number.isInteger(n)) : [];
  return { answerMarkdown: String(obj.answerMarkdown ?? ''), sources };
}
