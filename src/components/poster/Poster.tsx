import { forwardRef } from "react";
import trophy from "@/assets/trophy.png";
import type { Column, PosterData } from "@/lib/poster-data";

function mix(a: string, b: string, t: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + ((pb[i] ?? v) - v) * t));
  return `rgb(${c.join(",")})`;
}

/** Real text with a per-character colour ramp (canvas export cannot do background-clip:text). */
function Ramp({ text, from, to }: { text: string; from: string; to: string }) {
  const chars = Array.from(text);
  return (
    <>
      {chars.map((ch, i) => (
        <span key={i} style={{ color: mix(from, to, chars.length > 1 ? i / (chars.length - 1) : 0) }}>
          {ch}
        </span>
      ))}
    </>
  );
}

function Chevrons() {
  return (
    <div className="p-chev" aria-hidden>
      {[0.2, 0.4, 0.65, 1].map((o) => (
        <span key={o} style={{ opacity: o }}>
          »
        </span>
      ))}
    </div>
  );
}

interface Segment {
  group: string;
  cols: Column[];
}

export function segments(columns: Column[]): Segment[] {
  const out: Segment[] = [];
  for (const col of columns) {
    const g = col.group.trim();
    const last = out[out.length - 1];
    if (g && last && last.group === g) last.cols.push(col);
    else out.push({ group: g, cols: [col] });
  }
  return out;
}

export function HeadCell({ col }: { col: Column }) {
  return (
    <>
      {col.title}
      {col.sub.trim() ? <small>{col.sub}</small> : null}
    </>
  );
}

export const Poster = forwardRef<HTMLDivElement, { data: PosterData }>(function Poster({ data }, ref) {
  const { table } = data;
  const segs = segments(table.columns);
  const hasGroups = segs.some((s) => s.group);
  const total = table.columns.reduce((n, c) => n + (c.weight || 1), 0) || 1;

  return (
    <div className="poster" ref={ref}>
      <div className="p-head">
        <div className="p-title-row">
          <Chevrons />
          <div className="p-title">
            <Ramp text={data.titleLeft} from="#b23cc4" to="#8a44c8" />
          </div>
          {data.showTrophy ? <img className="p-trophy" src={trophy} alt="" /> : null}
          <div className="p-title">
            <Ramp text={data.titleRight} from="#8048c8" to="#5b3fb8" />
          </div>
          <Chevrons />
        </div>
        {data.productName.trim() ? <div className="p-product">{data.productName}</div> : null}
        {data.features.length > 0 ? (
          <div className="p-feats" style={{ gridTemplateColumns: `repeat(${data.features.length}, minmax(0, 1fr))` }}>
            {data.features.map((f) => (
              <div className="p-feat" key={f.id}>
                <div className="p-feat-h">{f.title}</div>
                <div className="p-feat-b">
                  <span className="p-tri" />
                  <span>{f.desc}</span>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {data.caseLabel.trim() || data.caseText.trim() ? (
        <div className="p-case">
          <span className="p-case-sq" />
          <span>
            <b>{data.caseLabel}</b>
            {data.caseText.trim() ? `【 ${data.caseText} 】` : null}
          </span>
        </div>
      ) : null}

      <table className="p-table">
        <colgroup>
          {table.columns.map((c) => (
            <col key={c.id} style={{ width: `${(((c.weight || 1) / total) * 100).toFixed(3)}%` }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {segs.map((s, i) =>
              s.group ? (
                <th key={i} className="p-grp" colSpan={s.cols.length}>
                  {s.group}
                </th>
              ) : (
                <th key={i} rowSpan={hasGroups ? 2 : 1} style={{ height: hasGroups ? undefined : 73 }}>
                  {s.cols[0] ? <HeadCell col={s.cols[0]} /> : null}
                </th>
              ),
            )}
          </tr>
          {hasGroups ? (
            <tr>
              {segs
                .filter((s) => s.group)
                .flatMap((s) => s.cols)
                .map((c) => (
                  <th key={c.id} className="p-sub">
                    <HeadCell col={c} />
                  </th>
                ))}
            </tr>
          ) : null}
        </thead>
        <tbody>
          {table.rows.map((r) => (
            <tr key={r.id}>
              {r.cells.map((cell, ci) => {
                const cls =
                  cell.style === "highlight" ? "p-hl" : ci < table.leadCount ? "p-lead" : cell.style === "note" ? "p-note" : "";
                return (
                  <td key={ci} className={cls}>
                    {cell.text}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="p-sum">
        <span className="p-sum-blk" />
        <div className="p-sum-lines">
          {data.summaryLines.map((line, i) => (
            <div className="p-sum-line" key={i}>
              <span className="p-tri" />
              <span>{line}</span>
            </div>
          ))}
        </div>
        <div className="p-rate">
          <span className="p-rate-label">{data.rateLabel}</span>
          <span className="p-rate-num">
            <Ramp text={data.rate} from="#a66be0" to="#f08ccc" />
          </span>
        </div>
        <div className="p-slogan">{data.slogan}</div>
      </div>

      {data.note.trim() ? <div className="p-notes">{data.note}</div> : null}
      {data.riskTip.trim() ? <div className="p-risk">{data.riskTip}</div> : null}

      {data.benefits.length > 0 ? (
        <div className="p-bens" style={{ gridTemplateColumns: `repeat(${data.benefits.length}, minmax(0, 1fr))` }}>
          {data.benefits.map((b) => (
            <div className="p-ben" key={b.id}>
              <div className="p-ben-h">
                <div>
                  {b.line1}
                  <span className="p-ben-amt">{b.amount}</span>
                </div>
                <div>{b.line2}</div>
              </div>
              <div className="p-ben-b">
                {b.items.map((it) => (
                  <div className="p-ben-item" key={it.id}>
                    <span className="p-check" />
                    <span>
                      {it.strong ? <b>{it.strong}</b> : null}
                      {it.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
});
