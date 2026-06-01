import { NextRequest, NextResponse } from 'next/server';
import { retrieveArticles } from '@/lib/article-rag';
import { answerFromArticles, isLlmConfigured } from '@/lib/llm';
import { marked } from 'marked';
import { sanitizeRichText } from '@/lib/sanitize';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!isLlmConfigured()) return NextResponse.json({ error: 'The AI backend is not configured.' }, { status: 503 });
  const body = (await req.json().catch(() => null)) as { question?: string } | null;
  const question = body?.question?.trim();
  if (!question) return NextResponse.json({ error: 'Please enter a question.' }, { status: 400 });
  if (question.length > 1000) return NextResponse.json({ error: 'Question is too long.' }, { status: 400 });

  const retrieved = await retrieveArticles(question);
  if (!retrieved.length) {
    return NextResponse.json({
      answerHtml: '<p>I could not find anything relevant in the sample articles. Try asking about RAG, AI agents, or graph databases.</p>',
      sources: [],
    });
  }
  try {
    const { answerMarkdown, sources } = await answerFromArticles(question, retrieved.map((r) => ({ index: r.n, title: r.title, text: r.text })));
    const answerHtml = sanitizeRichText(await marked.parse(answerMarkdown || 'No answer was produced.', { async: true }));
    const used = sources.length ? retrieved.filter((r) => sources.includes(r.n)) : retrieved;
    return NextResponse.json({ answerHtml, sources: used.map((r) => ({ title: r.title, slug: r.slug, url: `/docs/${r.slug}` })) });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'AI request failed.' }, { status: 502 });
  }
}
