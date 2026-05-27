import { getScoreLevel } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ScoreBadgeProps {
  score: number;
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function ScoreBadge({ score, label, size = "md", className }: ScoreBadgeProps) {
  const level = getScoreLevel(score);

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-2.5 py-1",
    lg: "text-base px-3 py-1.5 font-semibold",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md font-medium",
        level === "high" && "score-badge-high",
        level === "medium" && "score-badge-medium",
        level === "low" && "score-badge-low",
        sizeClasses[size],
        className
      )}
    >
      {label && <span className="opacity-70">{label}</span>}
      {score}%
    </span>
  );
}
