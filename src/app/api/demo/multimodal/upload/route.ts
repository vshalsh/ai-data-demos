import { NextRequest, NextResponse } from 'next/server';
import { putDoc } from '@/lib/demo-store';

export const dynamic = 'force-dynamic';
const MAX_BYTES = 8 * 1024 * 1024; // 8MB
const IMAGE_MIMES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'];
const IMAGE_EXTS = ['png', 'jpg', 'jpeg', 'webp', 'gif'];

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get('file') as File | null;
  if (!file || typeof file.arrayBuffer !== 'function') return NextResponse.json({ error: 'No image provided.' }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'Image exceeds the 8MB limit.' }, { status: 400 });

  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!IMAGE_MIMES.includes(file.type) && !IMAGE_EXTS.includes(ext)) {
    return NextResponse.json({ error: 'Unsupported file type. Upload an image (PNG, JPG, WebP, or GIF).' }, { status: 400 });
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const sig = buf.subarray(0, 4).toString('hex');
  const looksImage =
    sig.startsWith('89504e47') || // PNG
    sig.startsWith('ffd8ff') || // JPEG
    buf.subarray(0, 4).toString('ascii') === 'RIFF' || // WebP
    buf.subarray(0, 3).toString('ascii') === 'GIF'; // GIF
  if (!looksImage) return NextResponse.json({ error: 'File does not look like a valid image.' }, { status: 400 });

  const mime = file.type && file.type.startsWith('image/') ? file.type : `image/${ext === 'jpg' ? 'jpeg' : ext}`;
  const id = putDoc({ name: file.name, mimeType: mime, base64: buf.toString('base64') });
  return NextResponse.json({ id, name: file.name });
}
