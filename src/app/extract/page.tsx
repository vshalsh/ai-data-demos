import { DemoShell } from '@/components/DemoShell';
import { ExtractDemo } from '@/components/demo/ExtractDemo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Structured Extraction' };

export default function Page() {
  return (
    <DemoShell brand="Structured Extraction" iconName="dashboard" introKey="extract"
      title="Documents → Clean Structured Data"
      subtitle="Upload an invoice, receipt, résumé, contract, or business card and turn it into clean, schema-aligned JSON — fields, line items, and a summary. PDF/image input needs a cloud vision backend; text works locally.">
      <ExtractDemo />
    </DemoShell>
  );
}
