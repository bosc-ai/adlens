import { Info } from "lucide-react";

export function Disclaimer() {
  return (
    <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 border border-border text-xs text-muted-foreground">
      <Info className="h-4 w-4 mt-0.5 shrink-0" />
      <p>
        This tool predicts creative strength based on conversion psychology principles.
        It does not access real performance metrics such as CTR, ROAS, or CPA.
      </p>
    </div>
  );
}
