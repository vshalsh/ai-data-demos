import { NextRequest } from 'next/server';
import { getSample } from './sample-data';

const MAX_BYTES = 8 * 1024 * 1024; // 8MB
export type CsvResult = { csv: string; name: string } | { error: string; status: number };

// Read a CSV from an uploaded file (multipart) or a built-in sample (JSON body).
export async function readCsvFromRequest(req: NextRequest): Promise<CsvResult> {
  const ctype = req.headers.get('content-type') || '';
  if (ctype.includes('application/json')) {
    const body = (await req.json().catch(() => null)) as { sample?: string } | null;
    const sample = getSample(body?.sample);
    if (!sample) return { error: 'Unknown sample dataset.', status: 400 };
    return { csv: sample.csv, name: `${sample.label} (sample)` };
  }
  const form = await req.formData();
  const file = form.get('file') as File | null;
  if (!file || typeof file.arrayBuffer !== 'function') return { error: 'No file provided.', status: 400 };
  if (file.size > MAX_BYTES) return { error: 'File exceeds the 8MB limit.', status: 400 };
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!['csv', 'tsv', 'txt'].includes(ext) && !file.type.startsWith('text/')) {
    return { error: 'Please upload a CSV file.', status: 400 };
  }
  return { csv: Buffer.from(await file.arrayBuffer()).toString('utf8'), name: file.name };
}
