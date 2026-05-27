import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Loader2, Sparkles, AlertCircle, TrendingUp, Brain, Zap, Target, MessageSquare, BarChart3, Lightbulb } from "lucide-react";
import { apiUrl } from "@/lib/api";

interface Analysis {
  hook_pattern?: string;
  emotional_triggers?: string[];
  offer_mechanism?: string;
  funnel_stage?: string;
  creative_format?: string;
  cta_pattern?: string;
  market_awareness_level?: string;
  hook_breakdown?: string[];
  emotional_drivers?: string[];
  offer_mechanics?: string[];
  creative_strategy?: string[];
  winning_pattern_summary?: string;
  improvement_suggestions?: string[];
  overall_score?: number;
}

function ScoreBadge({ score }: { score: number }) {
  const cls =
    score >= 70 ? "score-badge-high" :
    score >= 45 ? "score-badge-medium" :
    "score-badge-low";
  const label = score >= 70 ? "Strong" : score >= 45 ? "Average" : "Weak";
  return (
    <div className="flex items-center gap-3">
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ${cls}`}>
        <TrendingUp className="h-3.5 w-3.5" />
        Score: {score}/100
      </span>
      <span className="text-sm text-muted-foreground">{label} ad creative</span>
    </div>
  );
}

function Chip({ text }: { text: string }) {
  return (
    <span className="inline-block px-2.5 py-1 rounded-md text-xs font-medium bg-primary/10 text-primary border border-primary/20">
      {text}
    </span>
  );
}

function MetaCard({ label, value }: { label: string; value?: string }) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 p-3">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className="text-sm font-medium text-foreground">{value || "—"}</p>
    </div>
  );
}

function ListSection({ icon: Icon, title, items, color = "primary" }: {
  icon: React.ElementType;
  title: string;
  items?: string[];
  color?: string;
}) {
  if (!items?.length) return null;
  return (
    <div>
      <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground mb-2">
        <Icon className={`h-4 w-4 text-${color}-500`} />
        {title}
      </h4>
      <ul className="space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-muted-foreground/40 shrink-0" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function AnalysisResults({ analysis }: { analysis: Analysis }) {
  return (
    <div className="mt-8 space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-border">
        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
          <Brain className="h-4 w-4 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">AI Analysis</h3>
          <p className="text-xs text-muted-foreground">Powered by llama3.2:3b via Ollama</p>
        </div>
        {analysis.overall_score !== undefined && (
          <div className="ml-auto">
            <ScoreBadge score={analysis.overall_score} />
          </div>
        )}
      </div>

      {/* Emotional triggers */}
      {analysis.emotional_triggers?.length ? (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Emotional Triggers</p>
          <div className="flex flex-wrap gap-2">
            {analysis.emotional_triggers.map((t, i) => <Chip key={i} text={t} />)}
          </div>
        </div>
      ) : null}

      {/* Metadata grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <MetaCard label="Hook Pattern" value={analysis.hook_pattern} />
        <MetaCard label="Funnel Stage" value={analysis.funnel_stage} />
        <MetaCard label="Creative Format" value={analysis.creative_format} />
        <MetaCard label="CTA Pattern" value={analysis.cta_pattern} />
        <MetaCard label="Market Awareness" value={analysis.market_awareness_level} />
        <MetaCard label="Offer Mechanism" value={analysis.offer_mechanism} />
      </div>

      {/* Breakdown lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ListSection icon={Zap} title="Hook Breakdown" items={analysis.hook_breakdown} />
        <ListSection icon={Brain} title="Emotional Drivers" items={analysis.emotional_drivers} />
        <ListSection icon={Target} title="Offer Mechanics" items={analysis.offer_mechanics} />
        <ListSection icon={BarChart3} title="Creative Strategy" items={analysis.creative_strategy} />
      </div>

      {/* Winning pattern */}
      {analysis.winning_pattern_summary && (
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground mb-2">
            <MessageSquare className="h-4 w-4 text-primary" />
            Winning Pattern
          </h4>
          <p className="text-sm text-muted-foreground leading-relaxed">{analysis.winning_pattern_summary}</p>
        </div>
      )}

      {/* Improvement suggestions */}
      {analysis.improvement_suggestions?.length ? (
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground mb-3">
            <Lightbulb className="h-4 w-4 text-amber-500" />
            Improvement Suggestions
          </h4>
          <ul className="space-y-2">
            {analysis.improvement_suggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="mt-0.5 font-semibold text-amber-500 shrink-0">{i + 1}.</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function AddAdForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [form, setForm] = useState({
    advertiser_name: "",
    headline: "",
    ad_copy: "",
    cta: "",
    creative_type: "image",
    landing_page_url: "",
  });

  const update = (key: string, value: string) => setForm((p) => ({ ...p, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.advertiser_name.trim() && !form.headline.trim() && !form.ad_copy.trim()) {
      setError("Please fill in at least the advertiser name, headline, or ad copy.");
      return;
    }
    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const res = await fetch(apiUrl("/api/analyze-single"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          advertiser_name: form.advertiser_name || undefined,
          headline: form.headline || undefined,
          ad_copy: form.ad_copy || undefined,
          cta: form.cta || undefined,
          creative_type: form.creative_type || undefined,
          landing_page_url: form.landing_page_url || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `Server error ${res.status}`);
      }

      if (data.analysis) {
        setAnalysis(data.analysis);
      } else {
        throw new Error("AI returned no structured analysis. Try again.");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Advertiser Name</Label>
            <Input
              value={form.advertiser_name}
              onChange={(e) => update("advertiser_name", e.target.value)}
              placeholder="e.g. Nike"
              className="bg-secondary"
            />
          </div>
          <div className="space-y-2">
            <Label>Headline</Label>
            <Input
              value={form.headline}
              onChange={(e) => update("headline", e.target.value)}
              placeholder="Ad headline"
              className="bg-secondary"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Ad Copy</Label>
          <Textarea
            value={form.ad_copy}
            onChange={(e) => update("ad_copy", e.target.value)}
            placeholder="Paste the full ad copy here..."
            rows={5}
            className="bg-secondary resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>CTA</Label>
            <Input
              value={form.cta}
              onChange={(e) => update("cta", e.target.value)}
              placeholder="e.g. Shop Now"
              className="bg-secondary"
            />
          </div>
          <div className="space-y-2">
            <Label>Creative Type</Label>
            <Select value={form.creative_type} onValueChange={(v) => update("creative_type", v)}>
              <SelectTrigger className="bg-secondary"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="image">Image</SelectItem>
                <SelectItem value="video">Video</SelectItem>
                <SelectItem value="carousel">Carousel</SelectItem>
                <SelectItem value="ugc">UGC Video</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Landing Page URL</Label>
          <Input
            value={form.landing_page_url}
            onChange={(e) => update("landing_page_url", e.target.value)}
            placeholder="https://..."
            className="bg-secondary"
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3">
            <AlertCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing with llama3.2:3b…
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              Analyze Ad
            </>
          )}
        </Button>
      </form>

      {analysis && <AnalysisResults analysis={analysis} />}
    </div>
  );
}
