import type { Column } from './csv';
import { queryRows, type Dataset } from './csv';

// Column-level profiling shared by the data demos (EDA, Data Quality, Dictionary).
// Stats are computed in JS from the rows (already capped at load time).

export type Row = Record<string, string | number | null>;

export interface ColumnProfile {
  name: string;
  display: string;
  type: Column['type'];
  count: number;
  nonNull: number;
  nulls: number;
  nullPct: number;
  distinct: number;
  distinctPct: number;
  topValues: { value: string; count: number }[];
  examples: string[];
  // numeric
  min?: number;
  max?: number;
  mean?: number;
  median?: number;
  stddev?: number;
  outliers?: number;
  // text
  minLen?: number;
  maxLen?: number;
  detectedFormat?: string;
  formatMatchPct?: number;
}

const FORMATS: { name: string; re: RegExp }[] = [
  { name: 'email', re: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  { name: 'url', re: /^https?:\/\/\S+$/i },
  { name: 'date', re: /^(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})/ },
  { name: 'datetime', re: /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/ },
  { name: 'phone', re: /^[+]?[\d][\d\s().-]{6,}$/ },
  { name: 'boolean', re: /^(true|false|yes|no|y|n)$/i },
  { name: 'uuid', re: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i },
];

function quantile(sorted: number[], q: number): number {
  if (!sorted.length) return NaN;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  return sorted[base + 1] !== undefined ? sorted[base] + rest * (sorted[base + 1] - sorted[base]) : sorted[base];
}

export function loadAllRows(db: Dataset['db']): Row[] {
  return queryRows(db, 'SELECT * FROM data').rows;
}

export function profileColumn(col: Column, rows: Row[]): ColumnProfile {
  const all = rows.map((r) => r[col.name]);
  const nonNullVals = all.filter((v) => v !== null && v !== undefined && String(v).trim() !== '');
  const count = all.length;
  const nonNull = nonNullVals.length;
  const nulls = count - nonNull;

  const freq = new Map<string, number>();
  for (const v of nonNullVals) {
    const s = String(v);
    freq.set(s, (freq.get(s) || 0) + 1);
  }
  const topValues = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([value, c]) => ({ value, count: c }));
  const examples = [...freq.keys()].slice(0, 3);

  const profile: ColumnProfile = {
    name: col.name,
    display: col.display,
    type: col.type,
    count,
    nonNull,
    nulls,
    nullPct: count ? Math.round((nulls / count) * 1000) / 10 : 0,
    distinct: freq.size,
    distinctPct: nonNull ? Math.round((freq.size / nonNull) * 1000) / 10 : 0,
    topValues,
    examples,
  };

  if (col.type === 'INTEGER' || col.type === 'REAL') {
    const nums = nonNullVals.map((v) => Number(v)).filter((n) => Number.isFinite(n)).sort((a, b) => a - b);
    if (nums.length) {
      const sum = nums.reduce((a, b) => a + b, 0);
      const mean = sum / nums.length;
      const variance = nums.reduce((a, b) => a + (b - mean) ** 2, 0) / nums.length;
      const q1 = quantile(nums, 0.25), q3 = quantile(nums, 0.75), iqr = q3 - q1;
      const lo = q1 - 1.5 * iqr, hi = q3 + 1.5 * iqr;
      profile.min = nums[0];
      profile.max = nums[nums.length - 1];
      profile.mean = Math.round(mean * 1000) / 1000;
      profile.median = quantile(nums, 0.5);
      profile.stddev = Math.round(Math.sqrt(variance) * 1000) / 1000;
      profile.outliers = iqr > 0 ? nums.filter((n) => n < lo || n > hi).length : 0;
    }
  } else {
    const lens = nonNullVals.map((v) => String(v).length);
    if (lens.length) {
      profile.minLen = Math.min(...lens);
      profile.maxLen = Math.max(...lens);
    }
    // detect dominant format
    let best: { name: string; pct: number } | null = null;
    for (const f of FORMATS) {
      if (!nonNull) break;
      const matches = nonNullVals.filter((v) => f.re.test(String(v).trim())).length;
      const pct = Math.round((matches / nonNull) * 1000) / 10;
      if (pct >= 60 && (!best || pct > best.pct)) best = { name: f.name, pct };
    }
    if (best) {
      profile.detectedFormat = best.name;
      profile.formatMatchPct = best.pct;
    }
  }

  return profile;
}

export function profileDataset(columns: Column[], rows: Row[]): ColumnProfile[] {
  return columns.map((c) => profileColumn(c, rows));
}

// Count fully-duplicate rows across all columns.
export function duplicateRowCount(rows: Row[]): number {
  const seen = new Set<string>();
  let dups = 0;
  for (const r of rows) {
    const key = JSON.stringify(r);
    if (seen.has(key)) dups++;
    else seen.add(key);
  }
  return dups;
}
