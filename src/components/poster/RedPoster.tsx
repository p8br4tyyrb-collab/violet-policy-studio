import { forwardRef } from "react";
import type { RedPosterData } from "@/lib/poster-red-data";
import { HeadCell, segments } from "./Poster";

function Heading({ title, note }: { title: string; note: string }) {
  if (!title.trim() && !note.trim()) return null;
  return (
    <div className="r-heading">
      <div className="r-heading-t">
        <span className="r-bar" />
        <span>{title}</span>
      </div>
      <div className="r-heading-n">{note}</div>
    </div>
  );
}

export const RedPoster = forwardRef<HTMLDivElement, { data: RedPosterData }>(function RedPoster({ data }, ref) {
  const { table } = data;
  const segs = segments(table.columns);
  const hasGroups = segs.some((s) => s.group);
  const total = table.columns.reduce((n, c) => n + (c.weight || 1), 0) || 1;
  let plain = 0;

  return (
    <div className="poster-red" ref={ref}>
      <div className="r-head">
        <div className="r-head-text">
          <div className="r-brand">{data.brand}</div>
          <div className="r-title">{data.productName}</div>
          <div className="r-sub">{data.subtitle}</div>
        </div>
        {data.badge.trim() ? <div className="r-badge">{data.badge}</div> : null}
      </div>
      <div className="r-rule" />

      {data.features.length > 0 ? (
        <div className="r-sec">
          <div className="r-sec-h">{data.featuresTitle}</div>
          {data.features.map((f) => (
            <div className="r-feat" key={f.id}>
              <b>{f.strong}</b>
              {f.text}
            </div>
          ))}
        </div>
      ) : null}
      {data.ages.length > 0 ? (
        <div className="r-sec">
          <div className="r-sec-h">{data.agesTitle}</div>
          <div className="r-ages">
            {data.ages.map((a) => (
              <div className="r-age" key={a.id}>
                {a.strong}
                {a.text}
              </div>
            ))}
          </div>
        </div>
      ) : null}
      <div className="r-rule" />

      {data.cards.length > 0 ? (
        <div className="r-cards" style={{ gridTemplateColumns: `repeat(${data.cards.length}, minmax(0, 1fr))` }}>
          {data.cards.map((c) => (
            <div className="r-card" key={c.id}>
              <div className="r-card-l">{c.label}</div>
              <div className="r-card-v">{c.value}</div>
            </div>
          ))}
        </div>
      ) : null}

      <Heading title={data.tableTitle} note={data.tableNote} />
      <table className="r-table">
        <colgroup>
          {table.columns.map((c) => (
            <col key={c.id} style={{ width: `${(((c.weight || 1) / total) * 100).toFixed(3)}%` }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {segs.map((s, i) =>
              s.group ? (
                <th key={i} className="r-grp" colSpan={s.cols.length}>
                  {s.group}
                </th>
              ) : (
                <th key={i} rowSpan={hasGroups ? 2 : 1}>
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
                  <th key={c.id}>
                    <HeadCell col={c} />
                  </th>
                ))}
            </tr>
          ) : null}
        </thead>
        <tbody>
          {table.rows.map((r) => {
            // Zebra striping counts only untinted rows, like the original sheet.
            const cls = r.tone ? `r-${r.tone}` : plain++ % 2 === 1 ? "r-alt" : "";
            return (
              <tr key={r.id} className={cls}>
                {r.cells.map((cell, ci) => (
                  <td key={ci}>{cell.text}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>

      {data.benefits.length > 0 ? (
        <>
          <Heading title={data.benefitsTitle} note={data.benefitsNote} />
          <div className="r-bens" style={{ gridTemplateColumns: `repeat(${data.benefits.length}, minmax(0, 1fr))` }}>
            {data.benefits.map((b) => (
              <div className="r-ben" key={b.id}>
                <div className="r-ben-h">
                  <div>
                    {b.line1}
                    <span className="r-ben-amt">{b.amount}</span>
                  </div>
                  <div>{b.line2}</div>
                </div>
                <div className="r-ben-b">
                  {b.items.map((it) => (
                    <div className="r-ben-item" key={it.id}>
                      <span className="r-check" />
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
        </>
      ) : null}

      {data.riskTip.trim() ? <div className="r-risk">{data.riskTip}</div> : null}
    </div>
  );
});
