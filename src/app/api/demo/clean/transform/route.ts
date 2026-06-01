import { NextRequest, NextResponse } from 'next/server';
import { getDataset } from '@/lib/data-store';
import { isReadOnlySelect, queryRows } from '@/lib/csv';
import { planTransform, isLlmConfigured } from '@/lib/llm';

export const dynamic = 'force-dynamic';
const MAX_PREVIEW = 200;

export async function POST(req: NextRequest) {
  if (!isLlmConfigured()) return NextResponse.json({ error: 'The AI backend is not configured.' }, { status: 503 });
  const body = (await req.json().catch(() => null)) as { id?: string; instruction?: string } | null;
  const id = body?.id?.trim();
  const instruction = body?.instruction?.trim();
  if (!id || !instruction) return NextResponse.json({ error: 'Missing dataset or instruction.' }, { status: 400 });
  if (instruction.length > 1000) return NextResponse.json({ error: 'Instruction is too long.' }, { status: 400 });

  const ds = getDataset(id);
  if (!ds) return NextResponse.json({ error: 'Dataset expired or not found. Please load it again.' }, { status: 404 });

  try {
    const plan = await planTransform(instruction, ds.columns, ds.sample);
    if (!plan.sql || !isReadOnlySelect(plan.sql)) {
      return NextResponse.json({ error: 'Could not generate a safe read-only transformation for that instruction.', sql: plan.sql }, { status: 422 });
    }
    let result;
    try { result = queryRows(ds.db, plan.sql); }
    catch (err) { return NextResponse.json({ error: `The transformation failed: ${err instanceof Error ? err.message : 'SQL error.'}`, sql: plan.sql }, { status: 422 }); }
    return NextResponse.json({
      sql: plan.sql, explanation: plan.explanation, columns: result.columns,
      rows: result.rows.slice(0, MAX_PREVIEW), rowCount: result.rows.length, truncated: result.rows.length > MAX_PREVIEW,
    });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Request failed.' }, { status: 502 });
  }
}
