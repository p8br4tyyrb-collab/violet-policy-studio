import { useRef, useState, type ChangeEvent } from "react";
import { AlertTriangle, CheckCircle2, ImageUp, Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  countUncertain,
  keyYearRowIds,
  mergePages,
  toPosterTable,
  yearGaps,
  type ImportDraft,
  type PageResult,
} from "@/lib/plan-import";
import { recognizePlanPage } from "@/lib/plan-import.functions";
import { prepareImage } from "@/lib/plan-image";
import type { PageColumn } from "@/lib/plan-import";
import type { PosterTable } from "@/lib/poster-data";

/**
 * Reads plan-sheet photos into the editable table. The recogniser and merge logic live on
 * the server / in pure helpers; this component only drives the flow and the review screen.
 * Nothing is written to `table` until the user confirms in the preview.
 */
export function PlanImageImport({
  table,
  onImport,
}: {
  table: PosterTable;
  onImport: (table: PosterTable) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [draft, setDraft] = useState<ImportDraft | null>(null);
  const [rows, setRows] = useState<Set<string>>(new Set());
  const [cols, setCols] = useState<Set<string>>(new Set());
  const [gaps, setGaps] = useState<Array<[number, number]>>([]);

  const reset = () => {
    setDraft(null);
    setRows(new Set());
    setCols(new Set());
    setGaps([]);
    setProgress("");
  };

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []).filter(
      (f) => f.type === "image/jpeg" || f.type === "image/png",
    );
    input.value = ""; // allow picking the same file again
    if (!files.length) return;

    setBusy(true);
    setProgress("正在处理图片…");
    try {
      // Long screenshots are cut into overlapping tiles so small digits stay legible.
      const tiles: string[] = [];
      for (const file of files) {
        try {
          tiles.push(...(await prepareImage(file)));
        } catch {
          toast.error(`「${file.name}」无法读取，请换一张 JPG 或 PNG 图片`);
        }
      }
      if (!tiles.length) return;

      const pages: PageResult[] = [];
      let known: PageColumn[] = [];
      for (let i = 0; i < tiles.length; i++) {
        setProgress(
          `正在识别第 ${i + 1}/${tiles.length} 段${tiles.length > files.length ? "（长图已分段）" : ""}…`,
        );
        let result: Awaited<ReturnType<typeof recognizePlanPage>>;
        try {
          result = await recognizePlanPage({ data: { image: tiles[i], knownColumns: known } });
        } catch {
          toast.error("识别服务连接失败，请稍后重试");
          return;
        }
        if (!result.ok) {
          toast.error(result.error);
          continue; // skip this tile, keep the readable ones
        }
        pages.push(result.page);
        if (result.page.headerVisible && result.page.columns.length) known = result.page.columns;
      }

      if (!pages.length) {
        toast.error("没有识别到可用的表格，请确认图片中完整拍到了数据表");
        return;
      }

      const next = mergePages(pages);
      if (!next.rows.length || !next.columns.length) {
        toast.error("识别结果为空，请重新拍摄更清晰的图片");
        return;
      }
      setDraft(next);
      setRows(new Set(next.rows.map((r) => r.id))); // import everything by default: no silent data loss
      setCols(new Set(next.columns.map((c) => c.key)));
      setGaps(yearGaps(next));
      setProgress("");
    } finally {
      setBusy(false);
      setProgress("");
    }
  };

  const editCell = (rowId: string, colIndex: number, value: string) => {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            rows: prev.rows.map((r) =>
              r.id !== rowId
                ? r
                : {
                    ...r,
                    cells: r.cells.map((c, i) =>
                      i !== colIndex ? c : { text: value, uncertain: false },
                    ),
                  },
            ),
          }
        : prev,
    );
  };

  const deleteRow = (rowId: string) => {
    setDraft((prev) => (prev ? { ...prev, rows: prev.rows.filter((r) => r.id !== rowId) } : prev));
    setRows((prev) => {
      const next = new Set(prev);
      next.delete(rowId);
      return next;
    });
  };

  const toggle = (set: Set<string>, setter: (s: Set<string>) => void, key: string) => {
    const next = new Set(set);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setter(next);
  };

  const confirm = () => {
    if (!draft) return;
    if (!rows.size || !cols.size) {
      toast.error("请至少选择一行和一列再导入");
      return;
    }
    const uncertain = countUncertain(draft, rows, cols);
    if (
      uncertain > 0 &&
      !window.confirm(
        `还有 ${uncertain} 个单元格标记为“需核对”（可能模糊或缺失）。系统不会猜测数值，将以空值导入。确定继续吗？`,
      )
    ) {
      return;
    }
    onImport(toPosterTable(draft, rows, cols, table));
    reset();
    toast.success(`已导入 ${rows.size} 行 × ${cols.size} 列，可继续在表格中修改`);
  };

  const uncertainCount = draft ? countUncertain(draft) : 0;
  const selectedCount = draft ? draft.rows.filter((r) => rows.has(r.id)).length : 0;

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png"
        multiple
        className="hidden"
        onChange={(e) => void handleFiles(e)}
        aria-label="选择计划书图片"
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="min-h-11"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : <ImageUp className="size-4" />}
          {busy ? progress || "正在识别…" : "上传计划书图片"}
        </Button>
        {!busy && (
          <span className="text-xs text-muted-foreground">
            支持相册一次选多张 JPG/PNG，选好自动识别
          </span>
        )}
      </div>

      <Dialog open={draft !== null} onOpenChange={(open) => !open && reset()}>
        <DialogContent className="flex max-h-[94vh] w-[calc(100vw-1.5rem)] flex-col gap-3 overflow-hidden p-4 sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle>数据预览校对</DialogTitle>
            <DialogDescription>
              共识别 {draft?.rows.length ?? 0} 行 × {draft?.columns.length ?? 0} 列，其中{" "}
              {uncertainCount} 个单元格需核对。 红色标记的单元格可能模糊或缺失，
              <strong>系统不会自动猜测或补全数值</strong>，请手动确认或填写。
            </DialogDescription>
          </DialogHeader>

          {gaps.length > 0 && (
            <div className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-2 text-xs text-amber-700 dark:text-amber-400">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>
                检测到年度可能缺失：
                {gaps.map(([a, b]) => (a === b ? `${a} 年` : `${a}–${b} 年`)).join("、")}
                。可能漏拍了某些页，建议补拍后重新识别。
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 border-b border-border pb-2">
            <span className="text-xs text-muted-foreground">导入范围：</span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => draft && setRows(new Set(draft.rows.map((r) => r.id)))}
            >
              全选行
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => draft && setRows(keyYearRowIds(draft))}
            >
              仅关键年度
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setRows(new Set())}>
              清空行
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => draft && setCols(new Set(draft.columns.map((c) => c.key)))}
            >
              全选列
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setRows(new Set());
                setCols(new Set());
              }}
            >
              <RotateCcw className="size-3.5" /> 重置
            </Button>
          </div>

          {/* min-w-0 keeps the wide table inside the flex column; horizontal scroll on iPhone. */}
          <div className="min-h-0 min-w-0 flex-1 overflow-auto overscroll-x-contain rounded-md border border-border bg-muted/30">
            {draft && (
              <table className="min-w-max border-separate border-spacing-1 text-sm">
                <thead className="sticky top-0 z-20 bg-muted">
                  <tr>
                    <th className="sticky left-0 z-30 bg-muted px-2 text-xs font-medium text-muted-foreground">
                      <Checkbox
                        checked={rows.size === draft.rows.length && draft.rows.length > 0}
                        onCheckedChange={(checked) =>
                          setRows(checked ? new Set(draft.rows.map((r) => r.id)) : new Set())
                        }
                        aria-label="选择全部行"
                      />
                    </th>
                    {draft.columns.map((c, ci) => (
                      <th key={c.key} className="min-w-28 px-1 text-left align-top">
                        <div className="flex items-center gap-1">
                          <Checkbox
                            checked={cols.has(c.key)}
                            onCheckedChange={() => toggle(cols, setCols, c.key)}
                            aria-label={`导入列 ${c.title || `第${ci + 1}列`}`}
                          />
                          <div className="min-w-0 leading-tight">
                            {c.group && (
                              <div className="text-[11px] font-normal text-muted-foreground">
                                {c.group}
                              </div>
                            )}
                            <div className="break-all text-xs font-semibold">
                              {c.title || `未识别列${ci + 1}`}
                            </div>
                          </div>
                        </div>
                      </th>
                    ))}
                    <th className="px-1 text-xs font-medium text-muted-foreground">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {draft.rows.map((r, ri) => (
                    <tr key={r.id} className={rows.has(r.id) ? "" : "opacity-50"}>
                      <td className="sticky left-0 z-10 bg-muted px-2 text-center text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Checkbox
                            checked={rows.has(r.id)}
                            onCheckedChange={() => toggle(rows, setRows, r.id)}
                            aria-label={`导入第 ${ri + 1} 行`}
                          />
                          <span>{ri + 1}</span>
                        </div>
                      </td>
                      {r.cells.map((cell, ci) => (
                        <td key={ci} className="p-0">
                          <input
                            value={cell.text}
                            onChange={(e) => editCell(r.id, ci, e.target.value)}
                            aria-label={`第 ${ri + 1} 行 ${draft.columns[ci]?.title ?? ""}`}
                            className={`h-10 w-28 rounded-md border bg-card px-2 text-center text-base outline-hidden focus:ring-2 focus:ring-ring/40 ${
                              cell.uncertain
                                ? "border-red-500 bg-red-50 font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300"
                                : "border-input"
                            }`}
                          />
                        </td>
                      ))}
                      <td className="px-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-9 text-xs text-destructive"
                          onClick={() => deleteRow(r.id)}
                        >
                          删除
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <DialogFooter className="flex-wrap gap-2">
            <span className="mr-auto text-xs text-muted-foreground">
              将导入 {selectedCount} 行 × {cols.size} 列
            </span>
            <Button type="button" variant="outline" onClick={reset}>
              取消
            </Button>
            <Button type="button" onClick={confirm}>
              <CheckCircle2 className="size-4" /> 确认导入
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
