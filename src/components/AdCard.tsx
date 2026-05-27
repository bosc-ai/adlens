import { Link } from "react-router-dom";
import { ScoreBadge } from "./ScoreBadge";
import { FunnelBadge } from "./FunnelBadge";
import type { AdWithAnalysis } from "@/lib/types";
import { Image, Video, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";

interface AdCardProps {
  ad: AdWithAnalysis;
}

export function AdCard({ ad }: AdCardProps) {
  const analysis = ad.ad_analysis?.[0];

  return (
    <Link to={`/ad/${ad.id}`} className="glass-card group overflow-hidden block hover:border-primary/30 transition-all duration-300">
      {/* Creative preview */}
      <div className="relative aspect-video bg-muted overflow-hidden">
        {ad.creative_url ? (
          ad.creative_type === "video" ? (
            <div className="flex items-center justify-center h-full bg-muted">
              <Video className="h-10 w-10 text-muted-foreground" />
            </div>
          ) : (
            <img
              src={ad.creative_url}
              alt={ad.headline || "Ad creative"}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          )
        ) : (
          <div className="flex items-center justify-center h-full bg-gradient-to-br from-muted to-muted/50">
            <Image className="h-10 w-10 text-muted-foreground" />
          </div>
        )}
        {/* Score overlay */}
        {analysis && (
          <div className="absolute top-3 right-3">
            <ScoreBadge score={analysis.overall_score} size="sm" />
          </div>
        )}
        {/* Type badge */}
        <div className="absolute bottom-3 left-3 bg-background/80 backdrop-blur-md text-xs px-2.5 py-1 rounded-lg text-muted-foreground font-medium capitalize">
          {ad.creative_type}
        </div>
        {/* Hover arrow */}
        <div className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <ArrowUpRight className="h-4 w-4 text-primary-foreground" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-foreground truncate">{ad.advertiser_name}</span>
          {ad.active_days > 0 && (
            <span className="text-xs text-muted-foreground font-medium tabular-nums">{ad.active_days}d</span>
          )}
        </div>

        {ad.ad_copy && (
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {ad.ad_copy}
          </p>
        )}

        {analysis && (
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center gap-2 flex-wrap">
              {analysis.category && (
                <span className="text-[11px] bg-primary/10 text-primary px-2 py-0.5 rounded-md font-medium capitalize">
                  {analysis.category}
                </span>
              )}
              <FunnelBadge stage={analysis.funnel_stage} />
            </div>
            <div className="flex items-center gap-2">
              <ScoreBadge score={analysis.copy_score} label="Copy" size="sm" />
              <ScoreBadge score={analysis.creative_score} label="Creative" size="sm" />
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}
