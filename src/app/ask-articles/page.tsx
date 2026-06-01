import { DemoShell } from '@/components/DemoShell';
import { AskArticlesDemo } from '@/components/demo/AskArticlesDemo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Chat with the Articles' };

export default function Page() {
  return (
    <DemoShell brand="Chat with the Articles" iconName="message" introKey="ask-articles"
      title="Ask the Knowledge Base"
      subtitle="A retrieval-augmented assistant grounded in a small set of bundled sample articles. It retrieves the most relevant docs, answers strictly from them, and cites its sources.">
      <AskArticlesDemo />
    </DemoShell>
  );
}
