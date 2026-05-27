import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIES, FUNNEL_STAGES } from "@/lib/types";
import { Search, SlidersHorizontal, X, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface Filters {
  search: string;
  category: string;
  funnel_stage: string;
  creative_type: string;
  min_score: string;
}

interface SearchFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

const thinkingPhrases = [
  "Scanning ad library...",
  "Analyzing creatives...",
  "Matching patterns...",
  "Processing keywords...",
  "Searching database...",
];

function AIThinkingIndicator() {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex((i) => (i + 1) % thinkingPhrases.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -4, scale: 0.95 }}
      transition={{ duration: 0.25 }}
      className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2"
    >
      {/* Thinking dots */}
      <div className="flex items-center gap-0.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1 w-1 rounded-full bg-primary"
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
      </div>

      {/* Rotating phrase */}
      <AnimatePresence mode="wait">
        <motion.span
          key={phraseIndex}
          initial={{ opacity: 0, x: 5 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -5 }}
          transition={{ duration: 0.2 }}
          className="text-[11px] text-primary font-medium whitespace-nowrap hidden sm:inline"
        >
          {thinkingPhrases[phraseIndex]}
        </motion.span>
      </AnimatePresence>

      {/* Animated bot icon */}
      <motion.div
        animate={{ rotate: [0, 10, -10, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <Bot className="h-4 w-4 text-primary" />
      </motion.div>
    </motion.div>
  );
}

export function SearchFilters({ filters, onChange }: SearchFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const isTyping = filters.search.length > 0;

  const update = (key: keyof Filters, value: string) => {
    onChange({ ...filters, [key]: value });
  };

  const hasActiveFilters = filters.category !== "all" || filters.funnel_stage !== "all" || filters.creative_type !== "all" || filters.min_score !== "0";

  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by keyword, advertiser, or headline..."
            value={filters.search}
            onChange={(e) => update("search", e.target.value)}
            className={`pl-10 pr-52 h-11 bg-card border-border rounded-xl transition-all duration-300 ${isTyping ? "border-primary/50 shadow-[0_0_12px_hsl(var(--primary)/0.1)]" : ""}`}
          />
          <AnimatePresence>
            {isTyping && <AIThinkingIndicator />}
          </AnimatePresence>
        </div>
        <Button
          variant="outline"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={`h-11 rounded-xl px-4 gap-2 ${showAdvanced ? "border-primary text-primary bg-primary/5" : ""}`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden sm:inline">Filters</span>
          {hasActiveFilters && (
            <span className="h-2 w-2 rounded-full bg-primary" />
          )}
        </Button>
      </div>

      <AnimatePresence>
        {showAdvanced && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex flex-wrap gap-3 pt-1">
              <Select value={filters.category} onValueChange={(v) => update("category", v)}>
                <SelectTrigger className="w-[160px] bg-card border-border rounded-xl h-10">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filters.funnel_stage} onValueChange={(v) => update("funnel_stage", v)}>
                <SelectTrigger className="w-[140px] bg-card border-border rounded-xl h-10">
                  <SelectValue placeholder="Funnel Stage" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stages</SelectItem>
                  {FUNNEL_STAGES.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filters.creative_type} onValueChange={(v) => update("creative_type", v)}>
                <SelectTrigger className="w-[130px] bg-card border-border rounded-xl h-10">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="image">Image</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filters.min_score} onValueChange={(v) => update("min_score", v)}>
                <SelectTrigger className="w-[140px] bg-card border-border rounded-xl h-10">
                  <SelectValue placeholder="Min Score" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">Any Score</SelectItem>
                  <SelectItem value="60">60+ Score</SelectItem>
                  <SelectItem value="80">80+ Score</SelectItem>
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onChange({ search: filters.search, category: "all", funnel_stage: "all", creative_type: "all", min_score: "0" })}
                  className="text-xs text-muted-foreground h-10"
                >
                  <X className="h-3 w-3 mr-1" /> Clear
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
