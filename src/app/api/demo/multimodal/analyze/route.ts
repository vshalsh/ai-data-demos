import { NextRequest, NextResponse } from 'next/server';
import { getDoc } from '@/lib/demo-store';
import { analyzeImage, isLlmConfigured } from '@/lib/llm';
import { normalizeLanguage } from '@/lib/languages';
import { MODE_MAP } from '@/lib/multimodal-modes';
import { marked } from 'marked';
import { sanitizeRichText } from '@/lib/sanitize';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!isLlmConfigured()) return NextResponse.json({ error: 'The AI backend is not configured.' }, { status: 503 });

  const body = (await req.json().catch(() => null)) as
    | { id?: string; mode?: string; question?: string; language?: string }
    | null;
  const id = body?.id?.trim();
  const mode = MODE_MAP[body?.mode || ''] || MODE_MAP['describe'];
  const question = body?.question?.trim() || '';
  const language = normalizeLanguage(body?.language);
  if (!id) return NextResponse.json({ error: 'No image. Please upload or pick a sample first.' }, { status: 400 });
  if (mode.freeform && !question) return NextResponse.json({ error: 'Type a question for the image.' }, { status: 400 });
  if (question.length > 2000) return NextResponse.json({ error: 'Question is too long.' }, { status: 400 });

  const doc = getDoc(id);
  if (!doc) return NextResponse.json({ error: 'Image expired or not found. Please upload it again.' }, { status: 404 });
  if (!doc.base64 || !doc.mimeType) return NextResponse.json({ error: 'Stored item is not an image.' }, { status: 400 });

  try {
    const answer = await analyzeImage(
      mode.instruction,
      { mimeType: doc.mimeType, base64: doc.base64 },
      mode.freeform ? question : undefined,
      language,
    );
    const answerHtml = sanitizeRichText(await marked.parse(answer, { async: true }));
    return NextResponse.json({ answer, answerHtml });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'AI request failed.' }, { status: 502 });
  }
}
