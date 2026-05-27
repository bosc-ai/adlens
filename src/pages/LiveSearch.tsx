import { useState, useRef, useEffect, useMemo } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { LiveAnalysisResponse, LiveAnalysisStatus, AdSnapshotCard, AdScore } from "@/lib/types";
import { saveAd, isSaved, removeAd, loadInspiration } from "@/lib/inspirationStore";
import { apiUrl } from "@/lib/api";
import {
  Search, Loader2, Play, Images, ChevronDown, ChevronUp,
  Zap, TrendingUp, Target, Brain, Layers, BarChart2, Globe, Calendar,
  Bookmark, BookmarkCheck, Lightbulb, Sparkles, Wand2, GitBranch, Eye,
} from "lucide-react";

const COUNTRIES = [
  { value: "IN", label: "🇮🇳 India" },
  { value: "US", label: "🇺🇸 United States" },
  { value: "GB", label: "🇬🇧 United Kingdom" },
  { value: "CA", label: "🇨🇦 Canada" },
  { value: "AU", label: "🇦🇺 Australia" },
  { value: "DE", label: "🇩🇪 Germany" },
  { value: "AE", label: "🇦🇪 UAE" },
  { value: "SG", label: "🇸🇬 Singapore" },
];

const LIMITS = [5, 8, 10, 15, 20];

const QUICK_CHIPS = [
  "Mamaearth", "Nykaa", "CRED", "Zomato", "BYJU'S",
  "weight loss India", "digital marketing course", "fitness coaching",
];

// ── Score pill ────────────────────────────────────────────────────────────────
function ScorePill({ score }: { score: number }) {
  const cls =
    score >= 75 ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
    : score >= 55 ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30"
    : "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400 border-zinc-500/30";
  return (
    <span className={`text-[11px] px-2 py-0.5 rounded-full border font-semibold ${cls}`}>
      {score}/100
    </span>
  );
}

// ── Ad Creative Card ──────────────────────────────────────────────────────────
function AdCreativeCard({ ad, index, score, keyword, onSaveChange }: {
  ad: AdSnapshotCard;
  index: number;
  score?: AdScore;
  keyword: string;
  onSaveChange?: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const adId = ad.lib_id || `${ad.page_name}-${ad.start_date || ""}-${ad.body?.[0]?.slice(0, 40) || ""}`;
  const [saved, setSaved] = useState<boolean>(() => isSaved(adId));

  const mainText = ad.body[0] || "(no copy)";
  const isLong = mainText.length > 160;
  const displayText = expanded || !isLong ? mainText : mainText.slice(0, 160) + "…";

  const initials = (ad.page_name || "?")
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const toggleSave = () => {
    if (saved) {
      removeAd(adId);
      setSaved(false);
    } else {
      saveAd(ad, { keyword, score });
      setSaved(true);
    }
    onSaveChange?.();
  };

  return (
    <div
      className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden flex flex-col"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      {/* ── Creative Preview ── */}
      <div className="relative bg-zinc-100 dark:bg-zinc-800 aspect-[4/3] overflow-hidden">
        {ad.is_video && ad.media_url && !videoError ? (
          <>
            <video
              src={ad.media_url}
              poster={ad.all_creative_urls[0] || undefined}
              controls
              preload="metadata"
              onError={() => setVideoError(true)}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-2 left-2 bg-black/70 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
              <Play className="h-2.5 w-2.5 fill-white" /> VIDEO
            </div>
          </>
        ) : ad.media_url && !imgError ? (
          <img
            src={ad.media_url}
            alt={`Ad by ${ad.page_name}`}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-zinc-400 dark:text-zinc-600">
            <Images className="h-10 w-10" />
            <span className="text-xs">No preview available</span>
          </div>
        )}

        {/* Carousel badge */}
        {ad.is_carousel && (
          <div className="absolute top-2 right-2 bg-black/70 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
            <Layers className="h-2.5 w-2.5" /> CAROUSEL
          </div>
        )}

        {/* Score badge */}
        {score && (
          <div className="absolute bottom-2 left-2">
            <ScorePill score={score.score} />
          </div>
        )}

        {/* Save button */}
        <button
          onClick={toggleSave}
          className={`absolute bottom-2 right-2 h-8 w-8 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors ${
            saved
              ? "bg-emerald-500 text-white"
              : "bg-black/50 text-white hover:bg-black/70"
          }`}
          title={saved ? "Saved to Inspiration" : "Save to Inspiration"}
        >
          {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
        </button>

        {/* Multiple creatives strip */}
        {ad.all_creative_urls.length > 1 && (
          <div className="absolute bottom-12 left-0 right-0 flex gap-0.5 p-0.5 bg-black/30 overflow-x-auto">
            {ad.all_creative_urls.slice(0, 6).map((url, i) => (
              <img
                key={i}
                src={url}
                className="h-8 w-8 object-cover rounded shrink-0 opacity-80 hover:opacity-100 cursor-pointer"
                alt=""
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Advertiser header ── */}
      <div className="flex items-center gap-2.5 px-4 pt-3 pb-2">
        {ad.logo_url && !imgError ? (
          <img
            src={ad.logo_url}
            alt={ad.page_name}
            className="h-8 w-8 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        ) : (
          <div className="h-8 w-8 rounded-full bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-xs font-bold text-zinc-600 dark:text-zinc-300 shrink-0">
            {initials}
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-semibold truncate text-zinc-900 dark:text-zinc-100">{ad.page_name}</p>
          <p className="text-[11px] text-zinc-500">Sponsored</p>
        </div>
      </div>

      {/* ── Ad copy ── */}
      <div className="px-4 pb-3 flex-1 space-y-2">
        <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
          {displayText}
        </p>
        {isLong && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-600"
          >
            {expanded ? <><ChevronUp className="h-3 w-3" />Less</> : <><ChevronDown className="h-3 w-3" />More</>}
          </button>
        )}

        {expanded && ad.body.slice(1).map((line, i) => (
          <p key={i} className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">{line}</p>
        ))}

        {score?.reason && (
          <p className="text-[11px] text-zinc-500 italic leading-relaxed pt-1 border-t border-zinc-100 dark:border-zinc-800 mt-2">
            AI: {score.reason}
          </p>
        )}
      </div>

      {/* ── Footer ── */}
      {ad.start_date && (
        <div className="px-4 pb-3 pt-1 border-t border-zinc-100 dark:border-zinc-800 mt-auto">
          <span className="flex items-center gap-1 text-[11px] text-zinc-400">
            <Calendar className="h-3 w-3" /> Live from {ad.start_date}
          </span>
        </div>
      )}
    </div>
  );
}

// ── Insight Section ──────────────────────────────────────────────────────────
function InsightSection({ icon: Icon, title, items, accent = "blue" }: {
  icon: React.ElementType;
  title: string;
  items?: string[];
  accent?: "blue" | "emerald" | "amber" | "purple" | "rose";
}) {
  if (!items?.length) return null;
  const dotColor =
    accent === "emerald" ? "bg-emerald-500"
    : accent === "amber" ? "bg-amber-500"
    : accent === "purple" ? "bg-purple-500"
    : accent === "rose" ? "bg-rose-500"
    : "bg-blue-500";
  const iconColor =
    accent === "emerald" ? "text-emerald-500"
    : accent === "amber" ? "text-amber-500"
    : accent === "purple" ? "text-purple-500"
    : accent === "rose" ? "text-rose-500"
    : "text-blue-500";

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
      <h3 className="flex items-center gap-2 text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-3">
        <Icon className={`h-3.5 w-3.5 ${iconColor}`} />
        {title}
      </h3>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2.5 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
            <span className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${dotColor}`} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ── Analysis Panel ────────────────────────────────────────────────────────────
function AnalysisPanel({ analysis, keyword, adsCount }: {
  analysis: NonNullable<LiveAnalysisResponse["analysis"]>;
  keyword: string;
  adsCount: number;
}) {
  const grid = [
    { icon: Zap,       label: "Hook Pattern",      value: analysis.hook_pattern },
    { icon: Target,    label: "Funnel Stage",       value: analysis.funnel_stage },
    { icon: BarChart2, label: "Creative Format",    value: analysis.creative_format },
    { icon: TrendingUp,label: "CTA Pattern",        value: analysis.cta_pattern },
    { icon: Globe,     label: "Market Awareness",   value: analysis.market_awareness_level },
    { icon: Brain,     label: "Offer Mechanism",    value: analysis.offer_mechanism },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            AI Playbook — "{keyword}"
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">{adsCount} ads · analyzed by llama3.2:3b locally</p>
        </div>
        {analysis.emotional_triggers?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 justify-end">
            {analysis.emotional_triggers.map((t) => (
              <span key={t} className="text-[11px] bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-2 py-0.5 rounded-full capitalize">
                {t}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Metadata grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {grid.map(({ icon: Icon, label, value }) => (
          <div key={label} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <Icon className="h-3.5 w-3.5 text-zinc-400" />
              <span className="text-[11px] text-zinc-400 uppercase tracking-wide">{label}</span>
            </div>
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 capitalize">{value || "—"}</p>
          </div>
        ))}
      </div>

      {/* Winning summary */}
      {analysis.winning_pattern_summary && (
        <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4">
          <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-2">Winning Pattern</h3>
          <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
            {analysis.winning_pattern_summary}
          </p>
        </div>
      )}

      {/* ── Actionable sections ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <InsightSection icon={Eye} title="Key Insights" items={analysis.key_insights} accent="blue" />
        <InsightSection icon={Sparkles} title="What to Implement" items={analysis.what_to_implement} accent="emerald" />
        <InsightSection icon={Lightbulb} title="What You Can Do Better" items={analysis.improvements} accent="amber" />
        <InsightSection icon={Wand2} title="Reel & Content Ideas" items={analysis.reel_ideas} accent="purple" />
        <InsightSection icon={Brain} title="Ad Copy Variations" items={analysis.ad_copy_variations} accent="rose" />
        <InsightSection icon={GitBranch} title="Funnel Ideas to Try" items={analysis.funnel_ideas} accent="blue" />
      </div>

      {/* Pattern recap lists (kept for thoroughness) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <InsightSection icon={Zap}        title="Hook Breakdown"    items={analysis.hook_breakdown} />
        <InsightSection icon={Brain}      title="Emotional Drivers" items={analysis.emotional_drivers} />
        <InsightSection icon={Target}     title="Offer Mechanics"   items={analysis.offer_mechanics} />
        <InsightSection icon={BarChart2}  title="Creative Strategy" items={analysis.creative_strategy} />
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function LiveSearch() {
  const [keyword, setKeyword]   = useState("");
  const [country, setCountry]   = useState("IN");
  const [limit, setLimit]       = useState(8);
  const [status, setStatus]     = useState<LiveAnalysisStatus>("idle");
  const [result, setResult]     = useState<LiveAnalysisResponse | null>(null);
  const [error, setError]       = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"ads" | "analysis">("ads");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [savedCount, setSavedCount] = useState(() => loadInspiration().length);

  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<number | null>(null);

  const loading = status === "fetching" || status === "analyzing";

  // Build a quick map: ad index (1-based) → score
  const scoreMap = useMemo(() => {
    const m = new Map<number, AdScore>();
    result?.analysis?.ad_scores?.forEach((s) => m.set(s.index, s));
    return m;
  }, [result]);

  // ── Suggestions fetcher ──
  useEffect(() => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(async () => {
      try {
        const res = await fetch(apiUrl(`/api/suggest?q=${encodeURIComponent(keyword)}`));
        const data = await res.json();
        setSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
      } catch {
        setSuggestions([]);
      }
    }, 120);
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [keyword]);

  // ── Close dropdown on outside click ──
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!dropdownRef.current) return;
      if (!dropdownRef.current.contains(e.target as Node) && !inputRef.current?.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // ── Track saved count for header chip ──
  useEffect(() => {
    const refresh = () => setSavedCount(loadInspiration().length);
    window.addEventListener("adlens:inspiration-changed", refresh);
    return () => window.removeEventListener("adlens:inspiration-changed", refresh);
  }, []);

  async function handleSearch(e?: React.FormEvent, override?: string) {
    e?.preventDefault();
    const kw = (override ?? keyword).trim();
    if (!kw || loading) return;

    setShowDropdown(false);
    setError(null);
    setResult(null);
    setStatus("fetching");

    const timer = setTimeout(() => setStatus("analyzing"), 2000);

    try {
      const res = await fetch(apiUrl("/api/analyze"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword: kw, country, limit }),
      });

      clearTimeout(timer);
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || `Error ${res.status}`);

      setResult(payload as LiveAnalysisResponse);
      setStatus("complete");
      setActiveTab("ads");
    } catch (err) {
      clearTimeout(timer);
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  const pickSuggestion = (s: string) => {
    setKeyword(s);
    setShowDropdown(false);
    setTimeout(() => handleSearch(undefined, s), 30);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Header />

      {/* ── Search bar ── */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <form onSubmit={handleSearch} className="container max-w-6xl py-4">
          <div className="flex gap-2 items-center flex-wrap">
            {/* Keyword with autocomplete */}
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 z-10" />
              <Input
                ref={inputRef}
                value={keyword}
                onChange={(e) => { setKeyword(e.target.value); setShowDropdown(true); }}
                onFocus={() => setShowDropdown(true)}
                placeholder="Search brand, Facebook page, or niche…"
                className="pl-9 h-10 bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 focus:ring-2 focus:ring-blue-500/30 rounded-lg"
                disabled={loading}
                autoComplete="off"
              />
              {showDropdown && suggestions.length > 0 && (
                <div
                  ref={dropdownRef}
                  className="absolute top-full left-0 right-0 mt-1 z-50 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg shadow-lg max-h-72 overflow-y-auto"
                >
                  {suggestions.map((s) => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => pickSuggestion(s)}
                      className="w-full text-left px-3 py-2 text-sm text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center gap-2"
                    >
                      <Search className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                      <span className="truncate">{s}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Country */}
            <Select value={country} onValueChange={setCountry} disabled={loading}>
              <SelectTrigger className="h-10 w-44 bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-lg text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COUNTRIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Limit */}
            <Select value={String(limit)} onValueChange={(v) => setLimit(Number(v))} disabled={loading}>
              <SelectTrigger className="h-10 w-28 bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-lg text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LIMITS.map((n) => (
                  <SelectItem key={n} value={String(n)}>{n} ads</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Submit */}
            <Button
              type="submit"
              disabled={loading || !keyword.trim()}
              className="h-10 px-5 bg-zinc-900 hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200 text-white rounded-lg font-medium text-sm transition-colors"
            >
              {loading ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" />{status === "fetching" ? "Fetching…" : "Analyzing…"}</>
              ) : (
                <><Search className="h-4 w-4 mr-2" />Search</>
              )}
            </Button>
          </div>

          {/* Status text */}
          {loading && (
            <p className="text-xs text-zinc-400 mt-2 ml-1">
              {status === "fetching" ? "Pulling live ads from Meta Ad Library…" : "Running llama3.2:3b locally — analyzing patterns & scoring each ad…"}
            </p>
          )}
          {error && <p className="text-xs text-red-500 mt-2 ml-1">{error}</p>}
          {savedCount > 0 && !loading && (
            <p className="text-[11px] text-zinc-400 mt-2 ml-1">
              <Bookmark className="h-3 w-3 inline mr-1" />
              {savedCount} ad{savedCount === 1 ? "" : "s"} in your Inspiration vault
            </p>
          )}
        </form>
      </div>

      {/* ── Results area ── */}
      <main className="container max-w-6xl py-6">

        {/* Empty state */}
        {status === "idle" && !result && (
          <div className="text-center py-24">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 mb-4">
              <Search className="h-6 w-6 text-zinc-400" />
            </div>
            <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200 mb-1">Search Meta Ad Library</h2>
            <p className="text-sm text-zinc-400 max-w-sm mx-auto">
              Type a brand, Facebook page, or niche. We'll pull live ads from India and break them
              down — what's working, what to copy, and what to do better.
            </p>
            <div className="flex flex-wrap gap-2 justify-center mt-5">
              {QUICK_CHIPS.map((kw) => (
                <button
                  key={kw}
                  onClick={() => { setKeyword(kw); setTimeout(() => handleSearch(undefined, kw), 30); }}
                  className="text-sm px-3 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:border-zinc-400 dark:hover:border-zinc-500 transition-colors"
                >
                  {kw}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  "{result.keyword}"
                </h1>
                <span className="text-xs text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full">{result.country}</span>
                <span className="text-xs text-zinc-500">{result.ads_analyzed} ads found</span>
              </div>

              {result.analysis && (
                <div className="flex rounded-lg border border-zinc-200 dark:border-zinc-700 overflow-hidden bg-white dark:bg-zinc-900">
                  {(["ads", "analysis"] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-1.5 text-sm font-medium transition-colors ${
                        activeTab === tab
                          ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900"
                          : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                      }`}
                    >
                      {tab === "ads" ? `Ads (${result.ads_analyzed})` : "AI Playbook"}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {result.message && (
              <p className="text-sm text-zinc-500 py-8 text-center">{result.message}</p>
            )}

            {/* Ads grid */}
            {activeTab === "ads" && result.ads.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {result.ads.map((ad, i) => (
                  <AdCreativeCard
                    key={ad.lib_id || i}
                    ad={ad}
                    index={i}
                    score={scoreMap.get(i + 1)}
                    keyword={result.keyword}
                    onSaveChange={() => setSavedCount(loadInspiration().length)}
                  />
                ))}
              </div>
            )}

            {/* Analysis */}
            {activeTab === "analysis" && result.analysis && (
              <AnalysisPanel
                analysis={result.analysis}
                keyword={result.keyword}
                adsCount={result.ads_analyzed}
              />
            )}

            {/* Raw Ollama fallback */}
            {result.raw_ollama && (
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-4">
                <p className="text-xs text-zinc-400 font-mono whitespace-pre-wrap">{result.raw_ollama}</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
