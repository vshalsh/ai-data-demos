import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Data Demos — open-source, LLM-agnostic',
  description: 'A hub of working AI + data demos (Text-to-SQL, EDA, data quality, extraction, RAG, and more). Runs on a local Ollama model with no API key, or any cloud LLM.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
