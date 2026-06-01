import { NextRequest, NextResponse } from 'next/server';
import { putDoc } from '@/lib/demo-store';

export const dynamic = 'force-dynamic';
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_TEXT_CHARS = 120_000;
const TEXT_EXTS = ['txt', 'md', 'markdown', 'csv', 'tsv', 'json', 'log', 'yaml', 'yml', 'xml', 'html', 'htm'];
const IMAGE_MIMES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get('file') as File | null;
  if (!file || typeof file.arrayBuffer !== 'function') return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'File exceeds the 10MB limit.' }, { status: 400 });

  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const isPdf = file.type === 'application/pdf' || ext === 'pdf';
  const isImage = IMAGE_MIMES.includes(file.type) || ['png', 'jpg', 'jpeg', 'webp'].includes(ext);
  const isText = TEXT_EXTS.includes(ext) || file.type.startsWith('text/');
  const buf = Buffer.from(await file.arrayBuffer());

  if (isPdf) {
    if (buf.subarray(0, 5).toString('ascii') !== '%PDF-') return NextResponse.json({ error: 'File does not look like a valid PDF.' }, { status: 400 });
    const id = putDoc({ name: file.name, mimeType: 'application/pdf', base64: buf.toString('base64') });
    return NextResponse.json({ id, name: file.name, kind: 'pdf' });
  }
  if (isImage) {
    const mime = file.type && file.type.startsWith('image/') ? file.type : `image/${ext === 'jpg' ? 'jpeg' : ext}`;
    const id = putDoc({ name: file.name, mimeType: mime, base64: buf.toString('base64') });
    return NextResponse.json({ id, name: file.name, kind: 'image' });
  }
  if (isText) {
    let text = buf.toString('utf8'); let truncated = false;
    if (text.length > MAX_TEXT_CHARS) { text = text.slice(0, MAX_TEXT_CHARS); truncated = true; }
    const id = putDoc({ name: file.name, text });
    return NextResponse.json({ id, name: file.name, kind: 'text', truncated });
  }
  return NextResponse.json({ error: 'Unsupported file type. Upload a PDF, image, or text-based file. (PDF/image need a cloud vision backend.)' }, { status: 400 });
}
