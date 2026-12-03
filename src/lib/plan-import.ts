// Pure logic for importing plan-sheet photos: merging recognised pages by policy year and turning the result into a poster table.
import { newId, type Column, type PosterTable } from "./poster-data";

export interface PageColumn {
  group: string;
  title: string;
}

/** What the recogniser returns for one picture. `uncertain` lists cell indexes it could not read with certainty. */
export interface PageResult {
  headerVisible: boolean;
  columns: PageColumn[];
  rows: Array<{ cells: string[]; uncertain: number[] }>;
}

export interface ImportCell {
  text: string;
  uncertain: boolean;
}

export interface ImportColumn extends PageColumn {
  key: string;
}

export interface ImportRow {
  id: string;
  cells: ImportCell[];
}

export interface ImportDraft {
  columns: ImportColumn[];
  rows: ImportRow[];
}

const norm = (s: string) => s.replace(/\s+/g, "");
const YEAR_RE = /年度|保单年|年份/;
const LEAD_RE = /年度|保单年|年份|年龄/;

function pageKeys(columns: PageColumn[]): ImportColumn[] {
  const seen = new Map<string, number>();
  return columns.map((c) => {
    const base = `${norm(c.group)}|${norm(c.title)}`;
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return { key: n === 1 ? base : `${base}#${n}`, group: c.group.trim(), title: c.title.trim() };
  });
}

/** Position of the policy-year column, or -1. */
export function yearColumnIndex(columns: PageColumn[]): number {
  return columns.findIndex((c) => YEAR_RE.test(norm(c.title)));
}

function yearOf(cell: ImportCell | undefined): number | null {
  if (!cell || cell.uncertain) return null;
  const t = cell.text.trim();
  return /^\d{1,3}$/.test(t) ? Number(t) : null;
}

/** Two readings of the same cell: agree, or keep the certain one, or keep one and flag it. Never invents a value. */
function reconcile(a: ImportCell, b: ImportCell): ImportCell {
  if (a.text.trim() === b.text.trim()) return { text: a.text, uncertain: a.uncertain && b.uncertain };
  if (a.uncertain && !b.uncertain) return b;
  if (b.uncertain && !a.uncertain) return a;
  return { text: a.text.trim() ? a.text : b.text, uncertain: true };
}

/**
 * Joins the pages in upload order. Columns are matched by their printed group + name; rows with the same
 * policy year are one row; rows are ordered by year. A page without a header continues the previous header
 * when its column count matches, otherwise its columns stay unnamed and every cell is flagged.
 */
export function mergePages(pages: PageResult[]): ImportDraft {
  const columns: ImportColumn[] = [];
  const known = new Set<string>();
  let lastHeader: ImportColumn[] | null = null;
  let unnamed = 0;
  type Rec = { sort: number; seq: number; cells: Map<string, ImportCell> };
  const recs: Rec[] = [];
  const byYear = new Map<number, Rec>();
  let seq = 0;
  let maxYear = 0;

  for (const page of pages) {
    if (page.rows.length === 0) continue;
    const width = Math.max(...page.rows.map((r) => r.cells.length));
    let keys: ImportColumn[];
    let suspect = false;
    if (page.headerVisible && page.columns.length > 0) {
      keys = pageKeys(page.columns);
      lastHeader = keys;
    } else if (lastHeader && lastHeader.length === width) {
      keys = lastHeader;
    } else {
      suspect = true;
      keys = Array.from({ length: width }, () => {
        unnamed += 1;
        return { key: `?${unnamed}`, group: "", title: `未识别列${unnamed}` };
      });
    }
    for (const k of keys) {
      if (!known.has(k.key)) {
        known.add(k.key);
        columns.push(k);
      }
    }
    const yearAt = yearColumnIndex(keys);
    let prevYear: number | null = null;
    for (const row of page.rows) {
      const misaligned = row.cells.length !== keys.length;
      const cells = new Map<string, ImportCell>();
      keys.forEach((k, i) => {
        const text = (row.cells[i] ?? "").trim();
        cells.set(k.key, { text, uncertain: suspect || misaligned || row.uncertain.includes(i) });
      });
      const yearKey = yearAt >= 0 ? keys[yearAt]?.key : undefined;
      const year = yearKey ? yearOf(cells.get(yearKey)) : null;
      if (year !== null) {
        prevYear = year;
        maxYear = Math.max(maxYear, year);
        const existing = byYear.get(year);
        if (existing) {
          for (const [k, cell] of cells) {
            const old = existing.cells.get(k);
            existing.cells.set(k, old ? reconcile(old, cell) : cell);
          }
          continue;
        }
        const rec: Rec = { sort: year, seq: seq++, cells };
        byYear.set(year, rec);
        recs.push(rec);
      } else {
        // No readable year (a total row, or an unreadable year): keep it right after the row it followed.
        const anchor = yearAt >= 0 ? (prevYear ?? maxYear) + 0.5 : Number.MAX_SAFE_INTEGER;
        recs.push({ sort: anchor, seq: seq++, cells });
      }
    }
  }

  recs.sort((a, b) => a.sort - b.sort || a.seq - b.seq);
  return {
    columns,
    rows: recs.map((r, i) => ({
      id: `imp${i}`,
      cells: columns.map((c) => r.cells.get(c.key) ?? { text: "", uncertain: false }),
    })),
  };
}

export function countUncertain(draft: ImportDraft, rowIds?: Set<string>, colKeys?: Set<string>): number {
  let n = 0;
  for (const r of draft.rows) {
    if (rowIds && !rowIds.has(r.id)) continue;
    r.cells.forEach((c, i) => {
      const key = draft.columns[i]?.key;
      if (c.uncertain && (!colKeys || (key !== undefined && colKeys.has(key)))) n += 1;
    });
  }
  return n;
}

/** Ranges of policy years that are absent although the sheet otherwise lists every year (a page was probably missed). */
export function yearGaps(draft: ImportDraft): Array<[number, number]> {
  const at = yearColumnIndex(draft.columns);
  if (at < 0) return [];
  const years = draft.rows.map((r) => yearOf(r.cells[at])).filter((y): y is number => y !== null);
  if (years.length < 4) return [];
  const gaps: Array<[number, number]> = [];
  let steps = 0;
  for (let i = 1; i < years.length; i++) {
    const prev = years[i - 1] ?? 0;
    const cur = years[i] ?? 0;
    if (cur - prev === 1) steps += 1;
    else if (cur - prev > 1) gaps.push([prev + 1, cur - 1]);
  }
  return steps >= (years.length - 1) * 0.6 ? gaps : [];
}

/** Rows a flyer usually shows: years 1-10, every 10th year, and the last year. */
export function keyYearRowIds(draft: ImportDraft): Set<string> {
  const at = yearColumnIndex(draft.columns);
  const ids = new Set<string>();
  if (at < 0) return ids;
  let last: string | null = null;
  for (const r of draft.rows) {
    const y = yearOf(r.cells[at]);
    if (y === null) continue;
    last = r.id;
    if (y <= 10 || y % 10 === 0) ids.add(r.id);
  }
  if (last) ids.add(last);
  return ids;
}

/**
 * Builds the poster table from the reviewed draft. A recognised column whose group + name (or, failing that,
 * name alone) equals a column of the current table keeps that column's layout; the printed names are never changed.
 */
export function toPosterTable(draft: ImportDraft, rowIds: Set<string>, colKeys: Set<string>, current: PosterTable): PosterTable {
  const picked = draft.columns.map((c, i) => ({ c, i })).filter(({ c }) => colKeys.has(c.key));
  const used = new Set<string>();
  const match = (c: ImportColumn): Column | undefined => {
    const free = current.columns.filter((x) => !used.has(x.id));
    const hit =
      free.find((x) => norm(x.title) === norm(c.title) && norm(x.group) === norm(c.group)) ??
      free.find((x) => norm(x.title) === norm(c.title));
    if (hit) used.add(hit.id);
    return hit;
  };
  const columns: Column[] = picked.map(({ c }) => {
    const hit = match(c);
    if (hit) return { ...hit, group: c.group || hit.group };
    return { id: newId(), title: c.title, sub: "", group: c.group, weight: LEAD_RE.test(norm(c.title)) ? 75 : 130 };
  });
  let lead = 0;
  while (lead < 2 && lead < picked.length && LEAD_RE.test(norm(picked[lead]?.c.title ?? ""))) lead += 1;
  return {
    leadCount: current.leadCount === 0 ? 0 : lead,
    columns,
    rows: draft.rows
      .filter((r) => rowIds.has(r.id))
      .map((r) => ({ id: newId(), cells: picked.map(({ i }) => ({ text: r.cells[i]?.text ?? "", style: "normal" as const })) })),
  };
}
