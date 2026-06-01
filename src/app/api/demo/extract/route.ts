import { NextRequest, NextResponse } from 'next/server';
import { extractStructured, isLlmConfigured } from '@/lib/llm';
import { getExtractType } from '@/lib/extract-schemas';

export const dynamic = 'force-dynamic';
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_TEXT_CHARS = 120_000;
const TEXT_EXTS = ['txt', 'md', 'markdown', 'csv', 'tsv', 'json', 'log', 'yaml', 'yml', 'xml', 'html', 'htm'];
const IMAGE_MIMES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

export async function POST(req: NextRequest) {
  if (!isLlmConfigured()) return NextResponse.json({ error: 'The AI backend is not configured.' }, { status: 503 });
  const form = await req.formData();
  const file = form.get('file') as File | null;
  const type = getExtractType(form.get('type'));
  if (!file || typeof file.arrayBuffer !== 'function') return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'File exceeds the 10MB limit.' }, { status: 400 });

  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const isPdf = file.type === 'application/pdf' || ext === 'pdf';
  const isImage = IMAGE_MIMES.includes(file.type) || ['png', 'jpg', 'jpeg', 'webp'].includes(ext);
  const isText = TEXT_EXTS.includes(ext) || file.type.startsWith('text/');
  const buf = Buffer.from(await file.arrayBuffer());

  let doc: { mimeType?: string; base64?: string; text?: string };
  if (isPdf) {
    if (buf.subarray(0, 5).toString('ascii') !== '%PDF-') return NextResponse.json({ error: 'File does not look like a valid PDF.' }, { status: 400 });
    doc = { mimeType: 'application/pdf', base64: buf.toString('base64') };
  } else if (isImage) {
    const mime = file.type && file.type.startsWith('image/') ? file.type : `image/${ext === 'jpg' ? 'jpeg' : ext}`;
    doc = { mimeType: mime, base64: buf.toString('base64') };
  } else if (isText) {
    let text = buf.toString('utf8'); if (text.length > MAX_TEXT_CHARS) text = text.slice(0, MAX_TEXT_CHARS);
    doc = { text };
  } else {
    return NextResponse.json({ error: 'Unsupported file type. Upload a PDF, image, or text file. (PDF/image need a cloud vision backend.)' }, { status: 400 });
  }

  try {
    const result = await extractStructured(doc, type);
    return NextResponse.json({ ...result, name: file.name, typeKey: type.key });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Extraction failed.' }, { status: 502 });
  }
}
