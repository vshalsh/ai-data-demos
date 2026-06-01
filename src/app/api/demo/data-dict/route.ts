import { NextRequest, NextResponse } from 'next/server';
import { buildDataset } from '@/lib/csv';
import { readCsvFromRequest } from '@/lib/req';
import { loadAllRows, profileDataset } from '@/lib/profile';
import { describeDataColumns, type ColumnDoc, isLlmConfigured } from '@/lib/llm';

export const dynamic = 'force-dynamic';

interface DictColumn { name: string; display: string; type: string; nullPct: number; distinct: number; examples: string[]; businessName: string; description: string; pii: boolean; sensitivity: 'none' | 'low' | 'medium' | 'high' }

function toMarkdown(name: string, rowCount: number, cols: DictColumn[]): string {
  const head = `# Data Dictionary — ${name}\n\n_${rowCount.toLocaleString()} rows · ${cols.length} columns_\n\n`;
  const table = '| Column | Business name | Type | PII | Sensitivity | Null % | Examples | Description |\n|---|---|---|---|---|---|---|---|\n' +
    cols.map((c) => `| ${c.display} | ${c.businessName || ''} | ${c.type} | ${c.pii ? 'Yes' : 'No'} | ${c.sensitivity} | ${c.nullPct}% | ${c.examples.join(', ').replace(/\|/g, '\\|')} | ${(c.description || '').replace(/\|/g, '\\|')} |`).join('\n');
  return head + table + '\n';
}

export async function POST(req: NextRequest) {
  const csvRes = await readCsvFromRequest(req);
  if ('error' in csvRes) return NextResponse.json({ error: csvRes.error }, { status: csvRes.status });
  let dataset;
  try { dataset = await buildDataset(csvRes.csv); }
  catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : 'Could not read the dataset.' }, { status: 400 }); }
  try {
    const rows = loadAllRows(dataset.db);
    const profiles = profileDataset(dataset.columns, rows);
    let docs: ColumnDoc[] = [];
    if (isLlmConfigured()) {
      const ctx = `Dataset: ${csvRes.name}\nColumns:\n` + profiles.map((p) => `- ${p.name} [${p.type}]${p.detectedFormat ? ` format=${p.detectedFormat}` : ''} examples: ${p.examples.join(', ')}`).join('\n');
      try { docs = await describeDataColumns(ctx); } catch { /* optional */ }
    }
    const byName = new Map(docs.map((d) => [d.name, d]));
    const columns: DictColumn[] = profiles.map((p) => { const d = byName.get(p.name); return { name: p.name, display: p.display, type: p.type, nullPct: p.nullPct, distinct: p.distinct, examples: p.examples, businessName: d?.businessName || '', description: d?.description || '', pii: d?.pii || false, sensitivity: d?.sensitivity || 'none' }; });
    return NextResponse.json({ name: csvRes.name, rowCount: dataset.rowCount, piiCount: columns.filter((c) => c.pii).length, columns, markdown: toMarkdown(csvRes.name, dataset.rowCount, columns) });
  } finally { try { dataset.db.close(); } catch { /* ignore */ } }
}
