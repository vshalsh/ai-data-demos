import { DemoShell } from '@/components/DemoShell';
import { MultimodalDemo } from '@/components/demo/MultimodalDemo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Multimodal Playground' };

export default function Page() {
  return (
    <DemoShell
      brand="Multimodal Playground"
      iconName="vision"
      introKey="multimodal"
      title="Interactive Multimodal Playground"
      subtitle="Drop in an image — a receipt, chart, photo, or screenshot — and parse it on the spot: describe the scene, detect objects, read text (OCR), extract data from a chart or table, or ask your own question. Start instantly with a sample. Images run on a local vision model (Ollama / Llava) or any cloud vision LLM."
    >
      <MultimodalDemo />
    </DemoShell>
  );
}
