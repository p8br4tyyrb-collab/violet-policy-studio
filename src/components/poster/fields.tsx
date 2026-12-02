import type { ReactNode } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

// 16px inputs: smaller text makes iPhone zoom the page on focus.
export const big = "text-base md:text-base";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Label className="grid gap-1.5 text-xs font-medium text-muted-foreground">
      {label}
      {children}
    </Label>
  );
}

export function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button type="button" variant="ghost" size="icon" className="size-9 shrink-0 text-destructive" aria-label={label} onClick={onClick}>
      <Trash2 className="size-4" />
    </Button>
  );
}
