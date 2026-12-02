import type { ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { newId, type Benefit, type PosterData } from "@/lib/poster-data";
import { TableEditor } from "./TableEditor";

// 16px inputs: smaller text makes iPhone zoom the page on focus.
const big = "text-base md:text-base";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Label className="grid gap-1.5 text-xs font-medium text-muted-foreground">
      {label}
      {children}
    </Label>
  );
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button type="button" variant="ghost" size="icon" className="size-9 shrink-0 text-destructive" aria-label={label} onClick={onClick}>
      <Trash2 className="size-4" />
    </Button>
  );
}

export function Editor({ data, onChange }: { data: PosterData; onChange: (patch: Partial<PosterData>) => void }) {
  const setBenefit = (i: number, patch: Partial<Benefit>) =>
    onChange({ benefits: data.benefits.map((b, bi) => (bi === i ? { ...b, ...patch } : b)) });

  return (
    <Accordion type="single" collapsible defaultValue="title" className="rounded-xl border border-border bg-card px-4 shadow-soft">
      <AccordionItem value="title">
        <AccordionTrigger className="text-base">标题与产品名称</AccordionTrigger>
        <AccordionContent className="grid gap-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="宣传标题（左）">
              <Input className={big} value={data.titleLeft} onChange={(e) => onChange({ titleLeft: e.target.value })} />
            </Field>
            <Field label="宣传标题（右）">
              <Input className={big} value={data.titleRight} onChange={(e) => onChange({ titleRight: e.target.value })} />
            </Field>
          </div>
          <Field label="产品名称（副标题）">
            <Input className={big} value={data.productName} onChange={(e) => onChange({ productName: e.target.value })} />
          </Field>
          <Label className="flex items-center justify-between text-sm">
            显示标题中间的奖杯图标
            <Switch checked={data.showTrophy} onCheckedChange={(v) => onChange({ showTrophy: v })} />
          </Label>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="features">
        <AccordionTrigger className="text-base">产品特色 / 保障优势</AccordionTrigger>
        <AccordionContent className="grid gap-4">
          {data.features.map((f, i) => (
            <div key={f.id} className="grid gap-2 rounded-lg bg-muted/60 p-3">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
                <Field label={`特色 ${i + 1} 标题`}>
                  <Input
                    className={big}
                    value={f.title}
                    onChange={(e) => onChange({ features: data.features.map((x) => (x.id === f.id ? { ...x, title: e.target.value } : x)) })}
                  />
                </Field>
                <RemoveButton label={`删除特色 ${i + 1}`} onClick={() => onChange({ features: data.features.filter((x) => x.id !== f.id) })} />
              </div>
              <Field label={`特色 ${i + 1} 说明`}>
                <Textarea
                  className={big}
                  rows={3}
                  value={f.desc}
                  onChange={(e) => onChange({ features: data.features.map((x) => (x.id === f.id ? { ...x, desc: e.target.value } : x)) })}
                />
              </Field>
            </div>
          ))}
          <Button type="button" variant="secondary" onClick={() => onChange({ features: [...data.features, { id: newId(), title: "新特色", desc: "" }] })}>
            <Plus className="size-4" /> 新增特色
          </Button>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="case">
        <AccordionTrigger className="text-base">投保案例</AccordionTrigger>
        <AccordionContent className="grid gap-3">
          <Field label="栏目名称">
            <Input className={big} value={data.caseLabel} onChange={(e) => onChange({ caseLabel: e.target.value })} />
          </Field>
          <Field label="案例说明">
            <Textarea className={big} rows={3} value={data.caseText} onChange={(e) => onChange({ caseText: e.target.value })} />
          </Field>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="table">
        <AccordionTrigger className="text-base">计划书数据表</AccordionTrigger>
        <AccordionContent>
          <TableEditor table={data.table} onChange={(table) => onChange({ table })} />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="summary">
        <AccordionTrigger className="text-base">利益说明</AccordionTrigger>
        <AccordionContent className="grid gap-3">
          {data.summaryLines.map((line, i) => (
            <div key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
              <Field label={`说明 ${i + 1}`}>
                <Input
                  className={big}
                  value={line}
                  onChange={(e) => onChange({ summaryLines: data.summaryLines.map((x, xi) => (xi === i ? e.target.value : x)) })}
                />
              </Field>
              <RemoveButton label={`删除说明 ${i + 1}`} onClick={() => onChange({ summaryLines: data.summaryLines.filter((_, xi) => xi !== i) })} />
            </div>
          ))}
          <Button type="button" variant="secondary" onClick={() => onChange({ summaryLines: [...data.summaryLines, ""] })}>
            <Plus className="size-4" /> 新增说明
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Field label="重点数字前小字">
              <Input className={big} value={data.rateLabel} onChange={(e) => onChange({ rateLabel: e.target.value })} />
            </Field>
            <Field label="重点数字">
              <Input className={big} value={data.rate} onChange={(e) => onChange({ rate: e.target.value })} />
            </Field>
          </div>
          <Field label="右侧宣传语">
            <Input className={big} value={data.slogan} onChange={(e) => onChange({ slogan: e.target.value })} />
          </Field>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="notes">
        <AccordionTrigger className="text-base">备注与风险提示</AccordionTrigger>
        <AccordionContent className="grid gap-3">
          <Field label="备注（小字）">
            <Textarea className={big} rows={7} value={data.note} onChange={(e) => onChange({ note: e.target.value })} />
          </Field>
          <Field label="风险提示">
            <Textarea
              className={big}
              rows={3}
              placeholder="留空则不显示"
              value={data.riskTip}
              onChange={(e) => onChange({ riskTip: e.target.value })}
            />
          </Field>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="benefits" className="border-b-0">
        <AccordionTrigger className="text-base">底部权益分栏</AccordionTrigger>
        <AccordionContent className="grid gap-4">
          {data.benefits.map((b, i) => (
            <div key={b.id} className="grid gap-2 rounded-lg bg-muted/60 p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">分栏 {i + 1}</span>
                <RemoveButton label={`删除分栏 ${i + 1}`} onClick={() => onChange({ benefits: data.benefits.filter((x) => x.id !== b.id) })} />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Field label="前缀">
                  <Input className={big} value={b.line1} onChange={(e) => setBenefit(i, { line1: e.target.value })} />
                </Field>
                <Field label="金额">
                  <Input className={big} value={b.amount} onChange={(e) => setBenefit(i, { amount: e.target.value })} />
                </Field>
                <Field label="第二行">
                  <Input className={big} value={b.line2} onChange={(e) => setBenefit(i, { line2: e.target.value })} />
                </Field>
              </div>
              {b.items.map((it, ii) => (
                <div key={it.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-t border-border pt-2">
                  <div className="grid gap-1.5">
                    <Input
                      className={`${big} font-semibold`}
                      placeholder="加粗重点（可留空）"
                      aria-label={`分栏 ${i + 1} 第${ii + 1}条 加粗重点`}
                      value={it.strong}
                      onChange={(e) => setBenefit(i, { items: b.items.map((x) => (x.id === it.id ? { ...x, strong: e.target.value } : x)) })}
                    />
                    <Input
                      className={big}
                      placeholder="权益内容"
                      aria-label={`分栏 ${i + 1} 第${ii + 1}条 内容`}
                      value={it.text}
                      onChange={(e) => setBenefit(i, { items: b.items.map((x) => (x.id === it.id ? { ...x, text: e.target.value } : x)) })}
                    />
                  </div>
                  <RemoveButton
                    label={`删除分栏 ${i + 1} 第${ii + 1}条`}
                    onClick={() => setBenefit(i, { items: b.items.filter((x) => x.id !== it.id) })}
                  />
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => setBenefit(i, { items: [...b.items, { id: newId(), strong: "", text: "" }] })}>
                <Plus className="size-4" /> 新增一条权益
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              onChange({ benefits: [...data.benefits, { id: newId(), line1: "总保费", amount: "", line2: "享受权益", items: [{ id: newId(), strong: "", text: "" }] }] })
            }
          >
            <Plus className="size-4" /> 新增分栏
          </Button>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
