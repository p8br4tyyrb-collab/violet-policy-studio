import { useState } from "react";
import { ArrowDownToLine, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  addColumn,
  addRow,
  deleteColumn,
  deleteRow,
  setCell,
  setColumn,
  setRowTone,
  type CellStyle,
  type PosterTable,
  type RowTone,
} from "@/lib/poster-data";
import { cn } from "@/lib/utils";

const STYLES: Array<{ value: CellStyle; label: string }> = [
  { value: "normal", label: "普通" },
  { value: "highlight", label: "蓝底重点" },
  { value: "note", label: "斜体标注" },
];

const TONES: Array<{ value: RowTone | null; label: string }> = [
  { value: null, label: "普通行" },
  { value: "gold", label: "金色行" },
  { value: "red", label: "亮红行" },
  { value: "deep", label: "深红行" },
];

const TONE_CLASS: Record<RowTone, string> = {
  gold: "bg-row-gold font-bold text-row-gold-foreground",
  red: "bg-row-red font-bold text-row-on",
  deep: "bg-row-deep font-bold text-row-on",
};

const inputBase =
  "h-10 w-24 rounded-md border border-input bg-card px-1.5 text-center text-base outline-hidden focus:border-ring focus:ring-2 focus:ring-ring/30";
const stickyCell = "sticky left-0 z-10 bg-muted px-1.5 text-xs font-medium text-muted-foreground";

/** rowTones: the template highlights whole rows (red sheet) instead of single cells (purple flyer). */
export function TableEditor({
  table,
  onChange,
  rowTones = false,
}: {
  table: PosterTable;
  onChange: (t: PosterTable) => void;
  rowTones?: boolean;
}) {
  const [sel, setSel] = useState<{ r: number; c: number } | null>(null);
  const selected = sel ? table.rows[sel.r]?.cells[sel.c] : undefined;
  const selectedRow = sel ? table.rows[sel.r] : undefined;
  const colName = (i: number) => (table.columns[i]?.title ?? "").replace(/\s+/g, "") || `第${i + 1}列`;

  return (
    // min-w-0: inside a grid parent the wide table would otherwise stretch this block and nothing could scroll.
    <div className="min-w-0 max-w-full space-y-3">
      {rowTones ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">{selectedRow ? `第${(sel?.r ?? 0) + 1}行颜色` : "点选一行可设置整行颜色"}</span>
          <div className="flex flex-wrap gap-1">
            {TONES.map((t) => (
              <Button
                key={t.label}
                type="button"
                size="sm"
                variant={selectedRow && (selectedRow.tone ?? null) === t.value ? "default" : "outline"}
                disabled={!selectedRow}
                onClick={() => sel && onChange(setRowTone(table, sel.r, t.value))}
              >
                {t.label}
              </Button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">{selected ? "选中单元格样式" : "点选一个单元格可设置样式"}</span>
          <div className="flex gap-1">
            {STYLES.map((s) => (
              <Button
                key={s.value}
                type="button"
                size="sm"
                variant={selected?.style === s.value ? "default" : "outline"}
                disabled={!selected}
                onClick={() => sel && onChange(setCell(table, sel.r, sel.c, { style: s.value }))}
              >
                {s.label}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* No touch-action limit here: the finger must still be able to scroll the page up and down from the table. */}
      <div className="w-full max-w-full overflow-x-auto overscroll-x-contain rounded-lg border border-border bg-muted/40">
        <table className="min-w-max border-separate border-spacing-1">
          <thead>
            <tr>
              <th className={stickyCell}>表头</th>
              {table.columns.map((c, i) => (
                <th key={c.id} className="font-normal">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 w-full text-xs text-muted-foreground"
                    aria-label={`删除列 ${colName(i)}`}
                    disabled={table.columns.length <= 1}
                    onClick={() => {
                      setSel(null);
                      onChange(deleteColumn(table, i));
                    }}
                  >
                    <Trash2 className="size-3.5" /> 删除列
                  </Button>
                </th>
              ))}
            </tr>
            <tr>
              <th className={stickyCell}>分组</th>
              {table.columns.map((c, i) => (
                <th key={c.id}>
                  <input
                    className={inputBase}
                    value={c.group}
                    placeholder="无"
                    aria-label={`${colName(i)} 分组`}
                    onChange={(e) => onChange(setColumn(table, i, { group: e.target.value }))}
                  />
                </th>
              ))}
            </tr>
            <tr>
              <th className={stickyCell}>列名</th>
              {table.columns.map((c, i) => (
                <th key={c.id}>
                  <textarea
                    className={cn(inputBase, "h-16 resize-none py-1 leading-tight font-semibold")}
                    rows={2}
                    value={c.title}
                    aria-label={`第${i + 1}列 列名`}
                    onChange={(e) => onChange(setColumn(table, i, { title: e.target.value }))}
                  />
                </th>
              ))}
            </tr>
            <tr>
              <th className={stickyCell}>小字</th>
              {table.columns.map((c, i) => (
                <th key={c.id}>
                  <input
                    className={inputBase}
                    value={c.sub}
                    placeholder="无"
                    aria-label={`${colName(i)} 小字`}
                    onChange={(e) => onChange(setColumn(table, i, { sub: e.target.value }))}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r, ri) => (
              <tr key={r.id}>
                <td className={stickyCell}>
                  <div className="flex items-center gap-0.5">
                    <span className="w-4 text-center">{ri + 1}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      aria-label={`在第${ri + 1}行下方插入一行`}
                      onClick={() => onChange(addRow(table, ri))}
                    >
                      <ArrowDownToLine className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8 text-destructive"
                      aria-label={`删除第${ri + 1}行`}
                      onClick={() => {
                        setSel(null);
                        onChange(deleteRow(table, ri));
                      }}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </td>
                {r.cells.map((cell, ci) => (
                  <td key={ci}>
                    <input
                      className={cn(
                        inputBase,
                        !rowTones && cell.style === "highlight" && "bg-cell-highlight font-bold text-cell-highlight-foreground",
                        !rowTones && cell.style === "note" && "italic text-cell-note",
                        rowTones && r.tone && TONE_CLASS[r.tone],
                        sel?.r === ri && sel.c === ci && "border-ring ring-2 ring-ring/40",
                      )}
                      value={cell.text}
                      inputMode="text"
                      aria-label={`第${ri + 1}行 ${colName(ci)}`}
                      onFocus={() => setSel({ r: ri, c: ci })}
                      onChange={(e) => onChange(setCell(table, ri, ci, { text: e.target.value }))}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button type="button" variant="secondary" onClick={() => onChange(addRow(table))}>
          <Plus className="size-4" /> 新增一行
        </Button>
        <Button type="button" variant="secondary" onClick={() => onChange(addColumn(table))}>
          <Plus className="size-4" /> 新增一列
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        列名可换行；相邻的列填写相同“分组”会合并出一个大表头。左右滑动可查看全部列。
      </p>
    </div>
  );
}
