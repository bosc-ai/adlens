import { getScoreLevel } from "@/lib/types";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface ScoreBarProps {
  label: string;
  score: number;
  max?: number;
}

export function ScoreBar({ label, score, max = 20 }: ScoreBarProps) {
  const pct = Math.min((score / max) * 100, 100);
  const level = getScoreLevel(pct);

  const bgColor = {
    high: "bg-emerald-500 dark:bg-emerald-400",
    medium: "bg-amber-500 dark:bg-amber-400",
    low: "bg-red-500 dark:bg-red-400",
  }[level];

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-foreground font-semibold tabular-nums">{score}/{max}</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
          className={cn("h-full rounded-full", bgColor)}
        />
      </div>
    </div>
  );
}
