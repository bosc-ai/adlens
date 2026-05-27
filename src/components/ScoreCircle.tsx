import { getScoreLevel } from "@/lib/types";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface ScoreCircleProps {
  score: number;
  label: string;
  size?: number;
}

export function ScoreCircle({ score, label, size = 120 }: ScoreCircleProps) {
  const level = getScoreLevel(score);
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const colorClass = {
    high: "text-emerald-500 dark:text-emerald-400",
    medium: "text-amber-500 dark:text-amber-400",
    low: "text-red-500 dark:text-red-400",
  }[level];

  const strokeColor = {
    high: "stroke-emerald-500 dark:stroke-emerald-400",
    medium: "stroke-amber-500 dark:stroke-amber-400",
    low: "stroke-red-500 dark:stroke-red-400",
  }[level];

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={5} className="stroke-muted" />
          <motion.circle
            cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={5}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
            className={cn(strokeColor)}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.6 }}
            className={cn("font-display font-bold", colorClass)}
            style={{ fontSize: size * 0.22 }}
          >
            {score}
          </motion.span>
        </div>
      </div>
      <span className="text-xs text-muted-foreground font-medium">{label}</span>
    </div>
  );
}
