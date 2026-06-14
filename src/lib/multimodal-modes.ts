// Preset tasks for the Interactive Multimodal Playground. Shared by the API
// route (which turns a mode key into a model instruction) and the client UI.

export interface PlaygroundMode {
  key: string;
  label: string;
  instruction: string;
  freeform?: boolean; // mode that uses the user's typed question
}

export const PLAYGROUND_MODES: PlaygroundMode[] = [
  {
    key: 'describe',
    label: 'Describe the image',
    instruction:
      'Describe this image in detail: the overall scene, the main objects, their layout and colours, and any notable context or mood.',
  },
  {
    key: 'objects',
    label: 'Detect objects & tags',
    instruction:
      'Identify the distinct objects in the image. Return a Markdown table with columns "Object" and "Where / detail", then add a final line of 5–10 short descriptive tags.',
  },
  {
    key: 'text',
    label: 'Read text (OCR)',
    instruction:
      'Transcribe ALL text visible in the image exactly, preserving line breaks and structure. If the text forms a receipt, label, or table, reproduce it as a Markdown table. If there is no readable text, say so.',
  },
  {
    key: 'data',
    label: 'Parse data / chart',
    instruction:
      'If the image contains a chart, table, receipt, or form, extract its data into a clean Markdown table and add 2–3 bullet-point insights. If it is not structured data, summarise any quantitative information that is present.',
  },
  {
    key: 'ask',
    label: 'Ask anything',
    instruction: 'Answer the user question about the image, grounded strictly in what is visible.',
    freeform: true,
  },
];

export const MODE_MAP: Record<string, PlaygroundMode> = Object.fromEntries(
  PLAYGROUND_MODES.map((m) => [m.key, m]),
);
