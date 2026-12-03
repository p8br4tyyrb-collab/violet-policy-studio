import { Plus } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { newId, type PosterData } from "@/lib/poster-data";
import { BenefitsFields } from "./BenefitsFields";
import { big, Field, RemoveButton } from "./fields";
import { PlanImageImport } from "./PlanImageImport";
import { TableEditor } from "./TableEditor";

export function Editor({ data, onChange }: { data: PosterData; onChange: (patch: Partial<PosterData>) => void }) {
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
        <AccordionContent className="grid gap-3">
          <PlanImageImport table={data.table} onImport={(table) => onChange({ table })} />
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
          <BenefitsFields benefits={data.benefits} onChange={(benefits) => onChange({ benefits })} />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
