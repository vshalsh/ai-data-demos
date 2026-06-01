import { NextRequest, NextResponse } from 'next/server';
import { getDoc } from '@/lib/demo-store';
import { answerFromDocument, isLlmConfigured } from '@/lib/llm';
import { normalizeLanguage } from '@/lib/languages';
import { marked } from 'marked';
import { sanitizeRichText } from '@/lib/sanitize';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!isLlmConfigured()) return NextResponse.json({ error: 'The AI backend is not configured.' }, { status: 503 });
  const body = (await req.json().catch(() => null)) as { id?: string; question?: string; language?: string } | null;
  const id = body?.id?.trim();
  const question = body?.question?.trim();
  const language = normalizeLanguage(body?.language);
  if (!id || !question) return NextResponse.json({ error: 'Missing document or question.' }, { status: 400 });
  if (question.length > 2000) return NextResponse.json({ error: 'Question is too long.' }, { status: 400 });

  const doc = getDoc(id);
  if (!doc) return NextResponse.json({ error: 'Document expired or not found. Please upload it again.' }, { status: 404 });

  try {
    const answer = await answerFromDocument(question, { mimeType: doc.mimeType, base64: doc.base64, text: doc.text }, language);
    const answerHtml = sanitizeRichText(await marked.parse(answer, { async: true }));
    return NextResponse.json({ answer, answerHtml });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'AI request failed.' }, { status: 502 });
  }
}
