import { DemoShell } from '@/components/DemoShell';
import { CleanerDemo } from '@/components/demo/CleanerDemo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'CSV Cleaner & Transformer' };

export default function Page() {
  return (
    <DemoShell brand="CSV Cleaner & Transformer" iconName="automation" introKey="clean"
      title="Clean & Reshape Data in Plain English"
      subtitle="Load a CSV, then describe the cleanup you want — trim, standardize, split, deduplicate, filter. The model writes a safe read-only transformation, shows a preview, and lets you download the cleaned file.">
      <CleanerDemo />
    </DemoShell>
  );
}
