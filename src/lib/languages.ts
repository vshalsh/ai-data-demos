// Languages offered in the Document Q&A demo. The RAG answer is written in the
// selected language; English is the default. ~10 options: 5 Indian + 5 global.
export const DEMO_LANGUAGES = [
  'English', // default (global)
  'Spanish',
  'French',
  'German',
  'Chinese (Mandarin)',
  'Hindi',
  'Bengali',
  'Tamil',
  'Telugu',
  'Marathi',
] as const;

export type DemoLanguage = (typeof DEMO_LANGUAGES)[number];

export function normalizeLanguage(input: unknown): string {
  const v = typeof input === 'string' ? input : '';
  return (DEMO_LANGUAGES as readonly string[]).includes(v) ? v : 'English';
}
