import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { LiveAnalysisResponse, LiveAnalysisStatus } from "@/lib/types";
import { AlertTriangle, Bot, Loader2, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { apiUrl } from "@/lib/api";

const DEFAULT_FIELDS = [
  "ad_creative_bodies",
  "ad_creative_link_titles",
  "page_name",
  "ad_snapshot_url",
  "impressions",
  "spend",
];

const FIELD_LABELS: Record<string, string> = {
  ad_creative_bodies: "Creative Bodies",
  ad_creative_link_titles: "Link Titles",
  page_name: "Page Name",
  ad_snapshot_url: "Snapshot URL",
  impressions: "Impressions",
  spend: "Spend",
};

const COUNTRY_OPTIONS = [
  { value: "US", label: "United States" },
  { value: "CA", label: "Canada" },
  { value: "GB", label: "United Kingdom" },
  { value: "AU", label: "Australia" },
  { value: "DE", label: "Germany" },
  { value: "FR", label: "France" },
  { value: "NL", label: "Netherlands" },
  { value: "SG", label: "Singapore" },
];

const LIMIT_OPTIONS = [5, 8, 10];

const statusCopy: Record<LiveAnalysisStatus, string> = {
  idle: "",
  fetching: "Fetching live ads...",
  analyzing: "Analyzing psychology patterns...",
  complete: "Analysis ready.",
  error: "Something went wrong. Check your API setup.",
};

export function LiveAnalyzeForm() {
  const [keyword, setKeyword] = useState("");
  const [country, setCountry] = useState("US");
  const [limit, setLimit] = useState(5);
  const [fields, setFields] = useState<string[]>(DEFAULT_FIELDS);
  const [status, setStatus] = useState<LiveAnalysisStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<LiveAnalysisResponse | null>(null);
  const timerRef = useRef<number | null>(null);
  const hookBreakdown = result?.analysis.hook_breakdown ?? [];
  const emotionalDrivers = result?.analysis.emotional_drivers ?? [];
  const offerMechanics = result?.analysis.offer_mechanics ?? [];
  const creativeStrategy = result?.analysis.creative_strategy ?? [];

  const fieldsOrdered = useMemo(() => {
    return Object.keys(FIELD_LABELS).map((key) => ({ key, label: FIELD_LABELS[key] }));
  }, []);

  const toggleField = (fieldKey: string) => {
    setFields((prev) =>
      prev.includes(fieldKey)
        ? prev.filter((item) => item !== fieldKey)
        : [...prev, fieldKey]
    );
  };

  const resetTimers = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!keyword.trim()) {
      setErrorMessage("Keyword is required.");
      return;
    }

    setErrorMessage(null);
    setStatus("fetching");
    setResult(null);

    resetTimers();
    timerRef.current = window.setTimeout(() => {
      setStatus("analyzing");
    }, 1000);

    try {
      const response = await fetch(apiUrl("/api/analyze"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keyword: keyword.trim(),
          country,
          limit,
          fields,
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.error || "Request failed");
      }

      setResult(payload as LiveAnalysisResponse);
      setStatus("complete");
    } catch (error) {
      setStatus("error");
      setErrorMessage(error instanceof Error ? error.message : "Request failed");
    } finally {
      resetTimers();
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Keyword *</Label>
            <Input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="e.g. productivity app"
              className="bg-secondary"
            />
          </div>
          <div className="space-y-2">
            <Label>Country</Label>
            <Select value={country} onValueChange={(value) => setCountry(value)}>
              <SelectTrigger className="bg-secondary">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COUNTRY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Ads per search</Label>
            <Select value={String(limit)} onValueChange={(value) => setLimit(Number(value))}>
              <SelectTrigger className="bg-secondary">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LIMIT_OPTIONS.map((value) => (
                  <SelectItem key={value} value={String(value)}>
                    {value} ads
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Keep this low for faster analysis and to avoid rate limits.
            </p>
          </div>
          <div className="space-y-2">
            <Label>Fields to request</Label>
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-border bg-card p-3">
              {fieldsOrdered.map((field) => (
                <label key={field.key} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Checkbox
                    checked={fields.includes(field.key)}
                    onCheckedChange={() => toggleField(field.key)}
                  />
                  {field.label}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={status === "fetching" || status === "analyzing"} className="h-11">
            {status === "fetching" || status === "analyzing" ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Working...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" /> Analyze Live Ads
              </>
            )}
          </Button>

          <AnimatePresence>
            {status !== "idle" && status !== "complete" && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="flex items-center gap-2 text-sm text-primary"
              >
                <Bot className="h-4 w-4" />
                {statusCopy[status]}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {errorMessage && (
          <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            <AlertTriangle className="h-4 w-4 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}
      </form>

      {result && (
        <div className="space-y-5">
          <div className="glass-card p-4 flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium">Results for</span>
            <span className="text-sm font-semibold text-primary">{result.keyword}</span>
            <span className="text-xs text-muted-foreground">{result.country}</span>
            <span className="text-xs text-muted-foreground">{result.ads_analyzed} ads analyzed</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="glass-card p-5 space-y-3">
              <h3 className="font-display font-semibold">Hook Breakdown</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {hookBreakdown.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="glass-card p-5 space-y-3">
              <h3 className="font-display font-semibold">Emotional Drivers</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {emotionalDrivers.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="glass-card p-5 space-y-3">
              <h3 className="font-display font-semibold">Offer Mechanics</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {offerMechanics.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="glass-card p-5 space-y-3">
              <h3 className="font-display font-semibold">Creative Strategy</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {creativeStrategy.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="glass-card p-5 space-y-3">
            <h3 className="font-display font-semibold">Winning Pattern Summary</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {result.analysis.winning_pattern_summary}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
