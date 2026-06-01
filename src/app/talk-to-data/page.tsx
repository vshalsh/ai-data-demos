import { DemoShell } from '@/components/DemoShell';
import { DataChatDemo } from '@/components/demo/DataChatDemo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Talk to Your Data' };

export default function Page() {
  return (
    <DemoShell brand="Talk to Your Data" iconName="pipeline" introKey="data-chat"
      title="Natural-Language Analytics"
      subtitle="Load a CSV and ask questions in plain English. The model writes read-only SQL, runs it on an in-memory SQLite engine, and returns a table plus a chart.">
      <DataChatDemo />
    </DemoShell>
  );
}
