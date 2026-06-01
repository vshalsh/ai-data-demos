import { NextRequest, NextResponse } from 'next/server';
import { buildDataset } from '@/lib/csv';
import { readCsvFromRequest } from '@/lib/req';
import { loadAllRows, profileDataset, duplicateRowCount, type ColumnProfile } from '@/lib/profile';
import { summarizeQuality, isLlmConfigured } from '@/lib/llm';

export const dynamic = 'force-dynamic';
type Severity = 'high' | 'medium' | 'low';
interface Issue { type: string; severity: Severity; detail: string }
const WEIGHT: Record<Severity, number> = { high: 30, medium: 15, low: 5 };

function columnIssues(p: ColumnProfile): Issue[] {
  const issues: Issue[] = [];
  if (p.nullPct > 0) issues.push({ type: 'Missing values', severity: p.nullPct > 20 ? 'high' : p.nullPct > 5 ? 'medium' : 'low', detail: `${p.nullPct}% null (${p.nulls} of ${p.count} rows)` });
  if (p.distinct <= 1 && p.nonNull > 0) issues.push({ type: 'No variance', severity: 'low', detail: 'All non-null values are identical' });
  if (p.type !== 'TEXT' && p.outliers && p.nonNull) { const pct = Math.round((p.outliers / p.nonNull) * 1000) / 10; issues.push({ type: 'Outliers', severity: pct > 5 ? 'medium' : 'low', detail: `${p.outliers} potential outliers (IQR, ${pct}%)` }); }
  if (p.type === 'TEXT' && p.detectedFormat && p.formatMatchPct != null && p.formatMatchPct < 100) { const off = Math.round((100 - p.formatMatchPct) * 10) / 10; issues.push({ type: `Inconsistent ${p.detectedFormat} format`, severity: p.formatMatchPct < 80 ? 'medium' : 'low', detail: `${off}% of values don't match the dominant ${p.detectedFormat} pattern` }); }
  return issues;
}
const score = (issues: Issue[]) => Math.max(0, 100 - issues.reduce((a, i) => a + WEIGHT[i.severity], 0));

export async function POST(req: NextRequest) {
  const csvRes = await readCsvFromRequest(req);
  if ('error' in csvRes) return NextResponse.json({ error: csvRes.error }, { status: csvRes.status });
  let dataset;
  try { dataset = await buildDataset(csvRes.csv); }
  catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : 'Could not read the dataset.' }, { status: 400 }); }
  try {
    const rows = loadAllRows(dataset.db);
    const profiles = profileDataset(dataset.columns, rows);
    const dupes = duplicateRowCount(rows);
    const columns = profiles.map((p) => { const issues = columnIssues(p); return { name: p.name, display: p.display, type: p.type, score: score(issues), issues }; });
    const colAvg = columns.length ? Math.round(columns.reduce((a, c) => a + c.score, 0) / columns.length) : 100;
    const dupPenalty = dupes > 0 ? Math.min(20, Math.round((dupes / dataset.rowCount) * 100) + 5) : 0;
    const overallScore = Math.max(0, colAvg - dupPenalty);
    const totalIssues = columns.reduce((a, c) => a + c.issues.length, 0) + (dupes > 0 ? 1 : 0);
    let summary = ''; let recommendations: string[] = [];
    if (isLlmConfigured() && totalIssues > 0) {
      const ctx = `Dataset: ${csvRes.name} (${dataset.rowCount} rows). Overall score: ${overallScore}/100. Duplicate rows: ${dupes}.\nIssues by column:\n` +
        columns.filter((c) => c.issues.length).map((c) => `- ${c.display} [${c.type}] score=${c.score}: ${c.issues.map((i) => `${i.type} (${i.severity}) — ${i.detail}`).join('; ')}`).join('\n');
      try { const r = await summarizeQuality(ctx); summary = r.summary; recommendations = r.recommendations; } catch { /* optional */ }
    } else if (totalIssues === 0) { summary = 'No data quality issues were detected: no missing values, duplicates, format inconsistencies, or statistical outliers.'; }
    return NextResponse.json({ name: csvRes.name, rowCount: dataset.rowCount, overallScore, duplicateRows: dupes, totalIssues, columns, summary, recommendations });
  } finally { try { dataset.db.close(); } catch { /* ignore */ } }
}
