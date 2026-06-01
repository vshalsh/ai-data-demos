import { DemoShell } from '@/components/DemoShell';
import { DocQaDemo } from '@/components/demo/DocQaDemo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Document Q&A' };

export default function Page() {
  return (
    <DemoShell brand="Document Q&A" iconName="brain" introKey="doc-qa"
      title="Ask Your Documents"
      subtitle="Upload a document and ask questions in natural language. Answers are grounded strictly in your file. Text files work locally; PDF/image input needs a cloud vision backend.">
      <DocQaDemo />
    </DemoShell>
  );
}
