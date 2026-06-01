import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDocBySlug } from '@/lib/article-rag';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = getDocBySlug(slug);
  return { title: doc ? doc.title : 'Document' };
}

export default async function DocPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = getDocBySlug(slug);
  if (!doc) notFound();

  return (
    <main className="container-app py-12">
      <div className="mx-auto max-w-2xl">
        <Link href="/ask-articles" className="text-sm font-semibold text-brand-deep hover:underline">← Back to the assistant</Link>
        <h1 className="mt-3 text-3xl font-extrabold text-ink">{doc.title}</h1>
        <span className="chip mt-3">Sample article</span>
        <div className="mt-6 space-y-4 leading-relaxed text-ink-soft">
          {doc.content.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </div>
    </main>
  );
}
