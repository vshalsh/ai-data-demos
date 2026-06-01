import { NextRequest, NextResponse } from 'next/server';
import { buildDataset } from '@/lib/csv';
import { readCsvFromRequest } from '@/lib/req';
import { loadAllRows, profileDataset, type ColumnProfile, type Row } from '@/lib/profile';
import { narrateInsights, isLlmConfigured } from '@/lib/llm';

export const dynamic = 'force-dynamic';
interface Chart { title: string; type: 'bar' | 'line'; points: { label: string; value: number }[] }

function buildCharts(profiles: ColumnProfile[], rows: Row[]): Chart[] {
  const charts: Chart[] = [];
  const cats = profiles.filter((p) => p.type === 'TEXT' && p.distinct >= 2 && p.distinct <= 12);
  const nums = profiles.filter((p) => p.type === 'INTEGER' || p.type === 'REAL');
  const timeish = profiles.find((p) => p.detectedFormat === 'date' || p.detectedFormat === 'datetime');
  if (cats[0]) {
    const c = cats[0]; const freq = new Map<string, number>();
    for (const r of rows) { const k = String(r[c.name] ?? '∅'); freq.set(k, (freq.get(k) || 0) + 1); }
    charts.push({ title: `Row count by ${c.display}`, type: 'bar', points: [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([label, value]) => ({ label, value })) });
  }
  if (cats[0] && nums[0]) {
    const c = cats[0], n = nums[0]; const sums = new Map<string, number>();
    for (const r of rows) { const k = String(r[c.name] ?? '∅'); const v = Number(r[n.name]); if (Number.isFinite(v)) sums.set(k, (sums.get(k) || 0) + v); }
    charts.push({ title: `Total ${n.display} by ${c.display}`, type: 'bar', points: [...sums.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([label, value]) => ({ label, value: Math.round(value * 100) / 100 })) });
  }
  if (timeish && nums[0]) {
    const n = nums[0]; const byDate = new Map<string, number>();
    for (const r of rows) { const k = String(r[timeish.name] ?? ''); const v = Number(r[n.name]); if (k && Number.isFinite(v)) byDate.set(k, (byDate.get(k) || 0) + v); }
    const points = [...byDate.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([label, value]) => ({ label, value: Math.round(value * 100) / 100 }));
    if (points.length >= 2) charts.push({ title: `${n.display} over ${timeish.display}`, type: 'line', points });
  }
  return charts.slice(0, 4);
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
    const charts = buildCharts(profiles, rows);
    let narrative: { headline: string; insights: string[] } = { headline: '', insights: [] };
    if (isLlmConfigured()) {
      const ctx = `Dataset: ${csvRes.name}\nRows: ${dataset.rowCount}, Columns: ${profiles.length}\n` +
        profiles.map((p) => p.type === 'TEXT'
          ? `- ${p.display} [TEXT] nulls=${p.nullPct}% distinct=${p.distinct}${p.detectedFormat ? ` format=${p.detectedFormat}` : ''} top=${p.topValues.slice(0, 3).map((t) => t.value).join('|')}`
          : `- ${p.display} [${p.type}] nulls=${p.nullPct}% min=${p.min} max=${p.max} mean=${p.mean} median=${p.median} stddev=${p.stddev} outliers=${p.outliers}`).join('\n');
      try { narrative = await narrateInsights(ctx); } catch { /* optional */ }
    }
    return NextResponse.json({ name: csvRes.name, rowCount: dataset.rowCount, columnCount: profiles.length, columns: profiles, charts, narrative });
  } finally {
    try { dataset.db.close(); } catch { /* ignore */ }
  }
}
