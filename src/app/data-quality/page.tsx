import { DemoShell } from '@/components/DemoShell';
import { DataQualityDemo } from '@/components/demo/DataQualityDemo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Data Quality Scorecard' };

export default function Page() {
  return (
    <DemoShell brand="Data Quality Scorecard" iconName="shield" introKey="data-quality"
      title="Score Your Data's Trustworthiness"
      subtitle="Scan a CSV for missing values, duplicates, statistical outliers, and inconsistent formats. Get a per-column and overall quality score with severity-rated issues and AI-prioritized fixes.">
      <DataQualityDemo />
    </DemoShell>
  );
}
