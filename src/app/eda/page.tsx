import { DemoShell } from '@/components/DemoShell';
import { EdaDemo } from '@/components/demo/EdaDemo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Auto-EDA Dashboard' };

export default function Page() {
  return (
    <DemoShell brand="Auto-EDA Dashboard" iconName="dashboard" introKey="eda"
      title="Instant Data Profiling & Dashboard"
      subtitle="Upload a CSV and get an instant exploratory analysis — column profiling, auto-generated charts, and an AI-written summary of what stands out.">
      <EdaDemo />
    </DemoShell>
  );
}
