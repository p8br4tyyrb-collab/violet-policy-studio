import { Plus } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { newId, type BenefitItem } from "@/lib/poster-data";
import type { RedPosterData } from "@/lib/poster-red-data";
import { BenefitsFields } from "./BenefitsFields";
import { big, Field, RemoveButton } from "./fields";
import { PlanImageImport } from "./PlanImageImport";
import { TableEditor } from "./TableEditor";

function PairList({
  name,
  items,
  onChange,
  long = false,
}: {
  name: string;
  items: BenefitItem[];
  onChange: (items: BenefitItem[]) => void;
  long?: boolean;
}) {
  const set = (id: string, patch: Partial<BenefitItem>) => onChange(items.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  return (
    <>
      {items.map((it, i) => (
        <div key={it.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg bg-muted/60 p-3">
          <div className="grid gap-1.5">
            <Input
              className={`${big} font-semibold`}
              placeholder="加粗开头"
              aria-label={`${name} ${i + 1} 加粗开头`}
              value={it.strong}
              onChange={(e) => set(it.id, { strong: e.target.value })}
            />
            {long ? (
              <Textarea className={big} rows={2} aria-label={`${name} ${i + 1} 内容`} value={it.text} onChange={(e) => set(it.id, { text: e.target.value })} />
            ) : (
              <Input className={big} aria-label={`${name} ${i + 1} 内容`} value={it.text} onChange={(e) => set(it.id, { text: e.target.value })} />
            )}
          </div>
          <RemoveButton label={`删除${name} ${i + 1}`} onClick={() => onChange(items.filter((x) => x.id !== it.id))} />
        </div>
      ))}
      <Button type="button" variant="secondary" onClick={() => onChange([...items, { id: newId(), strong: "", text: "" }])}>
        <Plus className="size-4" /> 新增{name}
      </Button>
    </>
  );
}

export function RedEditor({ data, onChange }: { data: RedPosterData; onChange: (patch: Partial<RedPosterData>) => void }) {
  return (
    <Accordion type="single" collapsible defaultValue="title" className="rounded-xl border border-border bg-card px-4 shadow-soft">
      <AccordionItem value="title">
        <AccordionTrigger className="text-base">标题与产品名称</AccordionTrigger>
        <AccordionContent className="grid gap-3">
          <Field label="品牌（顶部红字）">
            <Input className={big} value={data.brand} onChange={(e) => onChange({ brand: e.target.value })} />
          </Field>
          <Field label="产品名称">
            <Input className={big} value={data.productName} onChange={(e) => onChange({ productName: e.target.value })} />
          </Field>
          <Field label="副标题（灰色小字）">
            <Input className={big} value={data.subtitle} onChange={(e) => onChange({ subtitle: e.target.value })} />
          </Field>
          <Field label="右上角宣传语（可换行，留空则不显示）">
            <Textarea className={big} rows={2} value={data.badge} onChange={(e) => onChange({ badge: e.target.value })} />
          </Field>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="features">
        <AccordionTrigger className="text-base">产品特色</AccordionTrigger>
        <AccordionContent className="grid gap-3">
          <Field label="栏目名称">
            <Input className={big} value={data.featuresTitle} onChange={(e) => onChange({ featuresTitle: e.target.value })} />
          </Field>
          <PairList name="特色" long items={data.features} onChange={(features) => onChange({ features })} />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="ages">
        <AccordionTrigger className="text-base">投保年龄</AccordionTrigger>
        <AccordionContent className="grid gap-3">
          <Field label="栏目名称">
            <Input className={big} value={data.agesTitle} onChange={(e) => onChange({ agesTitle: e.target.value })} />
          </Field>
          <PairList name="年龄说明" items={data.ages} onChange={(ages) => onChange({ ages })} />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="cards">
        <AccordionTrigger className="text-base">投保信息卡片</AccordionTrigger>
        <AccordionContent className="grid gap-3">
          {data.cards.map((c, i) => (
            <div key={c.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-2">
              <Field label={`卡片 ${i + 1} 名称`}>
                <Input
                  className={big}
                  value={c.label}
                  onChange={(e) => onChange({ cards: data.cards.map((x) => (x.id === c.id ? { ...x, label: e.target.value } : x)) })}
                />
              </Field>
              <Field label={`卡片 ${i + 1} 内容`}>
                <Input
                  className={big}
                  value={c.value}
                  onChange={(e) => onChange({ cards: data.cards.map((x) => (x.id === c.id ? { ...x, value: e.target.value } : x)) })}
                />
              </Field>
              <RemoveButton label={`删除卡片 ${i + 1}`} onClick={() => onChange({ cards: data.cards.filter((x) => x.id !== c.id) })} />
            </div>
          ))}
          <Button type="button" variant="secondary" onClick={() => onChange({ cards: [...data.cards, { id: newId(), label: "", value: "" }] })}>
            <Plus className="size-4" /> 新增卡片
          </Button>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="table">
        <AccordionTrigger className="text-base">产品利益演示表</AccordionTrigger>
        <AccordionContent className="grid gap-3">
          <Field label="栏目名称">
            <Input className={big} value={data.tableTitle} onChange={(e) => onChange({ tableTitle: e.target.value })} />
          </Field>
          <Field label="右侧说明（小字）">
            <Input className={big} value={data.tableNote} onChange={(e) => onChange({ tableNote: e.target.value })} />
          </Field>
          <PlanImageImport table={data.table} onImport={(table) => onChange({ table })} />
          <TableEditor rowTones table={data.table} onChange={(table) => onChange({ table })} />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="benefits">
        <AccordionTrigger className="text-base">公司服务优势（底部权益分栏）</AccordionTrigger>
        <AccordionContent className="grid gap-4">
          <Field label="栏目名称">
            <Input className={big} value={data.benefitsTitle} onChange={(e) => onChange({ benefitsTitle: e.target.value })} />
          </Field>
          <Field label="右侧说明（小字）">
            <Input className={big} value={data.benefitsNote} onChange={(e) => onChange({ benefitsNote: e.target.value })} />
          </Field>
          <BenefitsFields benefits={data.benefits} onChange={(benefits) => onChange({ benefits })} />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="risk" className="border-b-0">
        <AccordionTrigger className="text-base">风险提示</AccordionTrigger>
        <AccordionContent>
          <Field label="风险提示（留空则不显示）">
            <Textarea className={big} rows={5} value={data.riskTip} onChange={(e) => onChange({ riskTip: e.target.value })} />
          </Field>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
