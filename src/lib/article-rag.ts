// Self-contained RAG corpus for the "Chat with the Articles" demo. A small set
// of bundled sample documents (no external DB). Keyword retrieval over chunks is
// plenty to demonstrate grounded, cited answers.

export interface BundledDoc { slug: string; title: string; content: string }

export const DOCS: BundledDoc[] = [
  {
    slug: 'why-rag-fails',
    title: 'Why RAG Systems Fail in Production',
    content:
      'Retrieval-Augmented Generation looks simple: embed documents, retrieve the top matches, and let the model answer. Prototypes demo well and then collapse on real data. The failure is rarely the model — it is the retrieval pipeline.\n\nThe common failure modes are predictable. Naive fixed-size chunking splits sentences and destroys meaning, so retrieval returns fragments that lack context. Pure vector search misses exact keywords, IDs, and rare terms; hybrid search that combines dense vectors with sparse keyword (BM25) retrieval is far more robust. Without a reranking step, the most relevant passage is often buried below loosely related ones. And without grounding instructions, the model fills gaps by inventing answers.\n\nEngineering each layer fixes it: structure-aware chunking, hybrid retrieval, a cross-encoder reranker, strict grounding ("answer only from the context; say if it is not present"), and an evaluation harness that measures retrieval hit-rate and answer faithfulness on a fixed question set. Measurement is what turns a fragile demo into a dependable system.',
  },
  {
    slug: 'designing-ai-agents',
    title: 'Designing Agentic AI: Orchestration, Tools, and Human-in-the-Loop',
    content:
      'An AI agent is a loop: the model observes state, decides an action, calls a tool, observes the result, and repeats until a goal is met. The hard parts are not the prompts — they are orchestration, tool design, memory, and control.\n\nTools should be few, well-named, and strongly typed, with validation on every argument; a sprawling tool surface confuses the model and widens the blast radius of mistakes. Memory needs a clear split between short-term working context and long-term retrievable knowledge, or the agent either forgets or drowns in stale context. Every consequential action — writing data, sending messages, spending money — belongs behind a human-in-the-loop checkpoint or a hard constraint.\n\nThe most effective agent designs constrain autonomy deliberately: bounded steps, explicit stopping conditions, and evaluation of the trajectory, not just the final answer. Autonomy is a dial, not a switch.',
  },
  {
    slug: 'when-to-use-graph-db',
    title: 'When to Use a Graph Database',
    content:
      'Relational databases model rows and columns; graph databases model entities and the relationships between them as first-class citizens. The question is not which is better, but which fits the shape of your queries.\n\nReach for a graph when relationships are the point: friend-of-friend traversal, recommendation paths, fraud rings, dependency chains, and knowledge graphs. These are queries where a relational design would require many self-joins that grow painful with depth. In a property graph, a multi-hop traversal is a natural, readable query (for example in Cypher) and stays fast because it follows direct pointers between connected nodes rather than recomputing joins.\n\nStay relational when your access patterns are mostly tabular aggregations, your relationships are shallow, or you need the maturity of SQL tooling and transactions across large fact tables. Many systems use both: a relational warehouse for analytics and a graph for connected, path-based questions.',
  },
];

export function getDocBySlug(slug: string): BundledDoc | undefined {
  return DOCS.find((d) => d.slug === slug);
}

export interface RetrievedSource { n: number; slug: string; title: string; text: string }

const STOP = new Set(['the', 'and', 'for', 'are', 'but', 'not', 'you', 'your', 'with', 'that', 'this', 'from', 'have', 'has', 'how', 'what', 'why', 'when', 'who', 'which', 'does', 'can', 'will', 'about', 'into', 'they', 'them', 'their', 'there', 'was', 'were', 'been', 'its', 'use', 'used']);
const tokenize = (s: string) => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter((t) => t.length > 2 && !STOP.has(t));
const chunk = (text: string, size = 500): string[] => {
  const out: string[] = []; let buf = '';
  for (const s of text.split(/(?<=[.!?])\s+/)) {
    if ((buf + ' ' + s).length > size && buf) { out.push(buf.trim()); buf = s; } else buf = buf ? `${buf} ${s}` : s;
  }
  if (buf.trim()) out.push(buf.trim());
  return out;
};

export async function retrieveArticles(question: string, topPosts = 3): Promise<RetrievedSource[]> {
  const q = tokenize(question);
  if (!q.length) return [];
  const qset = new Map<string, number>();
  for (const t of q) qset.set(t, (qset.get(t) || 0) + 1);
  const score = (text: string) => {
    const tf = new Map<string, number>();
    for (const t of tokenize(text)) tf.set(t, (tf.get(t) || 0) + 1);
    let s = 0; for (const [qt, qc] of qset) s += (tf.get(qt) || 0) * qc; return s;
  };
  const ranked = DOCS.map((d) => {
    const chunks = chunk(d.content).map((c) => ({ c, s: score(c) })).sort((a, b) => b.s - a.s);
    const best = chunks[0]?.s || 0;
    const excerpt = chunks.slice(0, 2).map((x) => x.c).join(' … ').slice(0, 1400);
    return { slug: d.slug, title: d.title, excerpt, score: best + score(d.title) * 3 };
  }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score).slice(0, topPosts);
  return ranked.map((r, i) => ({ n: i + 1, slug: r.slug, title: r.title, text: r.excerpt }));
}
