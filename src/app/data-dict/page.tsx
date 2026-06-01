import { DemoShell } from '@/components/DemoShell';
import { DataDictDemo } from '@/components/demo/DataDictDemo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Data Dictionary Generator' };

export default function Page() {
  return (
    <DemoShell brand="Data Dictionary Generator" iconName="dictionary" introKey="data-dict"
      title="Auto-Generate a Data Dictionary"
      subtitle="Upload a CSV and get a governance-ready data dictionary — inferred business meaning per column, PII flags, and sensitivity ratings — downloadable as Markdown.">
      <DataDictDemo />
    </DemoShell>
  );
}
