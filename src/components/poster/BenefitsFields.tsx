import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { newId, type Benefit } from "@/lib/poster-data";
import { big, Field, RemoveButton } from "./fields";

/** Editor for the bottom benefit columns, shared by every template. */
export function BenefitsFields({ benefits, onChange }: { benefits: Benefit[]; onChange: (benefits: Benefit[]) => void }) {
  const setBenefit = (i: number, patch: Partial<Benefit>) => onChange(benefits.map((b, bi) => (bi === i ? { ...b, ...patch } : b)));

  return (
    <>
      {benefits.map((b, i) => (
        <div key={b.id} className="grid gap-2 rounded-lg bg-muted/60 p-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">分栏 {i + 1}</span>
            <RemoveButton label={`删除分栏 ${i + 1}`} onClick={() => onChange(benefits.filter((x) => x.id !== b.id))} />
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
              <RemoveButton label={`删除分栏 ${i + 1} 第${ii + 1}条`} onClick={() => setBenefit(i, { items: b.items.filter((x) => x.id !== it.id) })} />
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
        onClick={() => onChange([...benefits, { id: newId(), line1: "总保费", amount: "", line2: "享受权益", items: [{ id: newId(), strong: "", text: "" }] }])}
      >
        <Plus className="size-4" /> 新增分栏
      </Button>
    </>
  );
}
