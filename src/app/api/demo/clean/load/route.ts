import { NextRequest, NextResponse } from 'next/server';
import { buildDataset } from '@/lib/csv';
import { putDataset } from '@/lib/data-store';
import { readCsvFromRequest } from '@/lib/req';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const csvRes = await readCsvFromRequest(req);
  if ('error' in csvRes) return NextResponse.json({ error: csvRes.error }, { status: csvRes.status });
  try {
    const dataset = await buildDataset(csvRes.csv);
    const id = putDataset(dataset, { name: csvRes.name });
    return NextResponse.json({
      id, name: csvRes.name, rowCount: dataset.rowCount,
      columns: dataset.columns.map((c) => ({ name: c.name, display: c.display, type: c.type })),
      sample: dataset.sample,
    });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Could not read the dataset.' }, { status: 400 });
  }
}
