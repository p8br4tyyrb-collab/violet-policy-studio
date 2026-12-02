import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Copy, Eye, FileImage, FolderOpen, Loader2, Printer, RotateCcw, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AnyPosterView } from "@/components/poster/AnyPosterView";
import { Editor } from "@/components/poster/Editor";
import { RedEditor } from "@/components/poster/RedEditor";
import { PosterPreview } from "@/components/poster/PosterPreview";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { clonePoster } from "@/lib/poster-data";
import { deliverFile, renderPosterPng, type ExportKind } from "@/lib/poster-export";
import { deletePoster, duplicatePoster, listPosters, loadWorkspace, savePoster, saveWorkspace, type SavedPoster } from "@/lib/poster-storage";
import { defaultWork, defaultWorkspace, isRed, templateLabel, templateOf, TEMPLATES, type AnyPoster, type TemplateId, type Work } from "@/lib/poster-templates";
import { cn } from "@/lib/utils";

const TITLE = "保险宣传图智能生成器";
const DESCRIPTION = "在线编辑保险宣传图：修改标题、数据表和权益说明，实时预览，一键导出高清 PNG 长图或 A4 打印图。";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

interface Result {
  blob: Blob;
  url: string;
  filename: string;
  kind: ExportKind;
}

function Index() {
  // Each template keeps its own working copy, so switching templates loses nothing.
  const [active, setActive] = useState<TemplateId>("purple");
  const [work, setWork] = useState<Record<TemplateId, Work>>(defaultWorkspace);
  const { data, name, currentId } = work[active];
  const patchCurrent = (patch: Partial<Work>) => setWork((w) => ({ ...w, [active]: { ...w[active], ...patch } }));
  const patchData = (patch: Partial<AnyPoster>) =>
    setWork((w) => ({ ...w, [active]: { ...w[active], data: { ...w[active].data, ...patch } as AnyPoster } }));
  const setName = (value: string) => patchCurrent({ name: value });
  /** Opens a poster in the template it belongs to. */
  const open = (next: Work) => {
    const t = templateOf(next.data);
    setWork((w) => ({ ...w, [t]: next }));
    setActive(t);
  };
  const [ready, setReady] = useState(false);
  const [library, setLibrary] = useState<SavedPoster[]>([]);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [exporting, setExporting] = useState<ExportKind | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLElement>(null);

  // Restore the last working copy from this device after hydration.
  useEffect(() => {
    const saved = loadWorkspace();
    if (saved) {
      setWork((w) => ({ ...w, ...saved.work }));
      setActive(saved.active);
    }
    setLibrary(listPosters());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) saveWorkspace({ active, work });
  }, [ready, active, work]);

  // The off-screen full-size poster is mounted only while exporting; capture it once painted.
  useEffect(() => {
    if (!exporting) return;
    let cancelled = false;
    const frame = requestAnimationFrame(() =>
      requestAnimationFrame(async () => {
        const node = exportRef.current;
        if (!node) return;
        try {
          const blob = await renderPosterPng(node, exporting);
          if (cancelled) return;
          const suffix = exporting === "a4" ? "A4打印" : "长图";
          setResult({ blob, url: URL.createObjectURL(blob), filename: `${name.trim() || "宣传图"}-${suffix}.png`, kind: exporting });
        } catch (error) {
          console.error(error);
          if (!cancelled) toast.error("图片生成失败，请重试");
        } finally {
          if (!cancelled) setExporting(null);
        }
      }),
    );
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [exporting, name]);

  const closeResult = () => {
    if (result) URL.revokeObjectURL(result.url);
    setResult(null);
  };

  const handleSave = () => {
    const saved = savePoster(currentId, name, data);
    if (!saved) {
      toast.error("保存失败：浏览器存储空间不足");
      return;
    }
    patchCurrent({ currentId: saved.id, name: saved.name });
    setLibrary(listPosters());
    toast.success(`已保存「${saved.name}」`);
  };

  const handleDuplicate = (sourceName: string, source: AnyPoster) => {
    const copy = duplicatePoster(sourceName, source);
    if (!copy) {
      toast.error("复制失败：浏览器存储空间不足");
      return;
    }
    open({ currentId: copy.id, name: copy.name, data: clonePoster(copy.data) });
    setLibrary(listPosters());
    setLibraryOpen(false);
    toast.success(`已复制为新模板「${copy.name}」`);
  };

  const handleLoad = (p: SavedPoster) => {
    open({ currentId: p.id, name: p.name, data: clonePoster(p.data) });
    setLibraryOpen(false);
    toast.success(`已载入「${p.name}」`);
  };

  const handleDelete = (p: SavedPoster) => {
    if (!window.confirm(`确定删除「${p.name}」吗？`)) return;
    deletePoster(p.id);
    setWork((w) => ({
      purple: w.purple.currentId === p.id ? { ...w.purple, currentId: null } : w.purple,
      red: w.red.currentId === p.id ? { ...w.red, currentId: null } : w.red,
    }));
    setLibrary(listPosters());
  };

  const handleReset = () => {
    if (!window.confirm("恢复为原始模板内容？当前未保存的修改会丢失。")) return;
    patchCurrent(defaultWork(active));
    setLibraryOpen(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto grid max-w-[1500px] gap-2 px-4 py-3 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center lg:gap-6">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <h1 className="truncate text-lg font-bold tracking-tight text-foreground">{TITLE}</h1>
            <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setLibraryOpen(true)}>
              <FolderOpen className="size-4" /> 我的模板
            </Button>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 lg:flex lg:justify-end">
            <Input
              className="text-base md:text-base lg:max-w-64"
              aria-label="模板名称"
              placeholder="模板名称"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Button onClick={handleSave}>
              <Save className="size-4" /> 保存
            </Button>
            <Button variant="secondary" onClick={() => handleDuplicate(name, data)}>
              <Copy className="size-4" /> 复制为新模板
            </Button>
            <Button variant="outline" className="hidden lg:inline-flex" onClick={() => setLibraryOpen(true)}>
              <FolderOpen className="size-4" /> 我的模板
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] px-4 pt-4">
        <div role="group" aria-label="选择模板" className="grid grid-cols-2 gap-2 sm:inline-grid">
          {TEMPLATES.map((t) => (
            <Button key={t.id} variant={active === t.id ? "default" : "outline"} aria-pressed={active === t.id} onClick={() => setActive(t.id)}>
              <span className={cn("size-3 shrink-0 rounded-full border border-background", t.id === "red" ? "bg-row-red" : "bg-primary")} />
              {t.label}
            </Button>
          ))}
        </div>
      </div>

      <main className="mx-auto grid max-w-[1500px] gap-6 px-4 py-5 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] lg:items-start">
        <section aria-label="编辑区" className="min-w-0">
          {isRed(data) ? <RedEditor data={data} onChange={patchData} /> : <Editor data={data} onChange={patchData} />}
        </section>

        <section aria-label="实时预览" ref={previewRef} className="min-w-0 scroll-mt-36 lg:sticky lg:top-24">
          <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <h2 className="text-sm font-semibold text-muted-foreground">实时预览</h2>
            <div className="flex gap-2">
              <Button disabled={exporting !== null} onClick={() => setExporting("long")}>
                {exporting === "long" ? <Loader2 className="size-4 animate-spin" /> : <FileImage className="size-4" />} 生成长图
              </Button>
              <Button variant="secondary" disabled={exporting !== null} onClick={() => setExporting("a4")}>
                {exporting === "a4" ? <Loader2 className="size-4 animate-spin" /> : <Printer className="size-4" />} 生成 A4
              </Button>
            </div>
          </div>
          <div className="lg:max-h-[calc(100vh-10.5rem)] lg:overflow-y-auto lg:rounded-lg">
            <div className="mx-auto lg:max-w-[820px]">
              <PosterPreview key={active} data={data} />
            </div>
          </div>
        </section>
      </main>

      <Button
        className="fixed right-4 bottom-4 z-20 rounded-full shadow-soft lg:hidden"
        onClick={() => previewRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
      >
        <Eye className="size-4" /> 看预览
      </Button>

      {exporting ? (
        <div aria-hidden style={{ position: "fixed", left: -20000, top: 0, width: 1280, pointerEvents: "none" }}>
          <AnyPosterView ref={exportRef} data={data} />
        </div>
      ) : null}

      <Sheet open={libraryOpen} onOpenChange={setLibraryOpen}>
        <SheetContent className="flex w-full flex-col gap-4 overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>我的模板</SheetTitle>
            <SheetDescription>模板保存在当前设备的浏览器中，换设备或清除浏览器数据后不会保留。</SheetDescription>
          </SheetHeader>
          <div className="grid gap-3 px-4">
            {library.length === 0 ? (
              <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">还没有保存的模板。编辑后点击“保存”即可出现在这里。</p>
            ) : (
              library.map((p) => (
                <div key={p.id} className="grid gap-2 rounded-lg border border-border bg-card p-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">
                      {p.name}
                      {p.id === currentId ? <span className="ml-2 text-xs font-normal text-primary">当前</span> : null}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {templateLabel(templateOf(p.data))} · {new Date(p.updatedAt).toLocaleString("zh-CN")}
                    </p>
                  </div>
                  <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
                    <Button size="sm" onClick={() => handleLoad(p)} aria-label={`载入 ${p.name}`}>
                      载入
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => handleDuplicate(p.name, p.data)} aria-label={`复制 ${p.name}`}>
                      复制
                    </Button>
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => handleDelete(p)} aria-label={`删除 ${p.name}`}>
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="size-4" /> 恢复原始模板
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={result !== null} onOpenChange={(open) => !open && closeResult()}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{result?.kind === "a4" ? "A4 打印图已生成" : "高清长图已生成"}</DialogTitle>
            <DialogDescription>点击“保存图片”，或在手机上长按图片保存到相册。</DialogDescription>
          </DialogHeader>
          {result ? (
            <img src={result.url} alt="生成的宣传图" className="mx-auto max-h-[55vh] w-auto rounded-md border border-border" />
          ) : null}
          <DialogFooter>
            <Button onClick={() => result && void deliverFile(result.blob, result.filename)}>
              <Save className="size-4" /> 保存图片
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
