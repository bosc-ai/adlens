import { cn } from "@/lib/utils";

const funnelConfig: Record<string, { label: string; className: string }> = {
  TOF: { label: "Top of Funnel", className: "bg-sky-500/15 text-sky-400 border-sky-500/30" },
  MOF: { label: "Mid Funnel", className: "bg-violet-500/15 text-violet-400 border-violet-500/30" },
  BOF: { label: "Bottom Funnel", className: "bg-rose-500/15 text-rose-400 border-rose-500/30" },
};

export function FunnelBadge({ stage }: { stage: string | null }) {
  if (!stage) return null;
  const config = funnelConfig[stage] ?? { label: stage, className: "bg-muted text-muted-foreground" };
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border", config.className)}>
      {config.label}
    </span>
  );
}
