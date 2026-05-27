type RateLimitEntry = {
  lastRequestAt: number;
  dailyCount: number;
  dayKey: string;
};

type LiveAdAnalysis = {
  hook_pattern: string;
  emotional_triggers: string[];
  offer_mechanism: string;
  funnel_stage: string;
  creative_format: string;
  cta_pattern: string;
  market_awareness_level: string;
  hook_breakdown: string[];
  emotional_drivers: string[];
  offer_mechanics: string[];
  creative_strategy: string[];
  winning_pattern_summary: string;
};

type LiveAnalysisResponse = {
  keyword: string;
  country: string;
  ads_analyzed: number;
  analysis: LiveAdAnalysis;
};

type AdSnapshot = {
  page_name?: string;
  ad_creative_bodies?: string[];
  ad_creative_link_titles?: string[];
  ad_snapshot_url?: string;
  impressions?: string | number | null;
  spend?: string | number | null;
};

const DEFAULT_FIELDS = [
  "ad_creative_bodies",
  "ad_creative_link_titles",
  "page_name",
  "ad_snapshot_url",
  "impressions",
  "spend",
];

const MAX_ADS_PER_REQUEST = 10;
const RATE_LIMIT_WINDOW_MS = 15000;
const MAX_DAILY_REQUESTS = 80;

const rateLimitStore = new Map<string, RateLimitEntry>();

function getDayKey(date = new Date()) {
  return date.toISOString().split("T")[0];
}

function getClientIp(request: { headers?: Record<string, string | string[] | undefined> }) {
  const header = request.headers?.["x-forwarded-for"];
  if (!header) return "unknown";
  const value = Array.isArray(header) ? header[0] : header;
  return value.split(",")[0].trim();
}

function enforceRateLimit(ip: string) {
  const now = Date.now();
  const dayKey = getDayKey();
  const entry = rateLimitStore.get(ip);

  if (!entry) {
    rateLimitStore.set(ip, { lastRequestAt: now, dailyCount: 1, dayKey });
    return null;
  }

  if (entry.dayKey !== dayKey) {
    rateLimitStore.set(ip, { lastRequestAt: now, dailyCount: 1, dayKey });
    return null;
  }

  if (now - entry.lastRequestAt < RATE_LIMIT_WINDOW_MS) {
    const waitMs = RATE_LIMIT_WINDOW_MS - (now - entry.lastRequestAt);
    return `Rate limit exceeded. Try again in ${Math.ceil(waitMs / 1000)}s.`;
  }

  if (entry.dailyCount >= MAX_DAILY_REQUESTS) {
    return "Daily request limit reached. Try again tomorrow.";
  }

  entry.lastRequestAt = now;
  entry.dailyCount += 1;
  rateLimitStore.set(ip, entry);
  return null;
}

function sanitizeFields(fields?: string[]) {
  if (!fields || fields.length === 0) return DEFAULT_FIELDS;
  const allowed = new Set(DEFAULT_FIELDS);
  return fields.filter((field) => allowed.has(field));
}

function clampLimit(limit?: number) {
  if (!limit || Number.isNaN(limit)) return 5;
  return Math.min(Math.max(limit, 1), MAX_ADS_PER_REQUEST);
}

function normalizeText(value?: string | null) {
  if (!value) return "";
  return value.replace(/\s+/g, " ").trim().slice(0, 500);
}

function compactAds(ads: AdSnapshot[]) {
  return ads.map((ad) => {
    const bodies = (ad.ad_creative_bodies || []).map((body) => normalizeText(body));
    const titles = (ad.ad_creative_link_titles || []).map((title) => normalizeText(title));
    return {
      page_name: ad.page_name || "",
      body: bodies.filter(Boolean).slice(0, 2),
      titles: titles.filter(Boolean).slice(0, 2),
      snapshot: ad.ad_snapshot_url || "",
      impressions: ad.impressions ?? null,
      spend: ad.spend ?? null,
    };
  });
}

function buildPrompt(keyword: string, ads: ReturnType<typeof compactAds>) {
  return [
    "You are a Meta Ads intelligence engine.",
    "Analyze the provided ad creatives and extract clear, structured insights.",
    "Return ONLY valid JSON with the schema below.",
    "",
    "Schema:",
    "{",
    "  \"hook_pattern\": string,",
    "  \"emotional_triggers\": string[],",
    "  \"offer_mechanism\": string,",
    "  \"funnel_stage\": string,",
    "  \"creative_format\": string,",
    "  \"cta_pattern\": string,",
    "  \"market_awareness_level\": string,",
    "  \"hook_breakdown\": string[],",
    "  \"emotional_drivers\": string[],",
    "  \"offer_mechanics\": string[],",
    "  \"creative_strategy\": string[],",
    "  \"winning_pattern_summary\": string",
    "}",
    "",
    `Keyword: ${keyword}`,
    "Ads:",
    JSON.stringify(ads, null, 2),
  ].join("\n");
}

function extractJson(text: string) {
  const first = text.indexOf("{");
  const last = text.lastIndexOf("}");
  if (first === -1 || last === -1 || last <= first) return null;
  const jsonText = text.slice(first, last + 1);
  try {
    return JSON.parse(jsonText);
  } catch {
    return null;
  }
}

async function fetchMetaAds(keyword: string, country: string, limit: number, fields: string[], token: string) {
  const params = new URLSearchParams({
    search_terms: keyword,
    ad_type: "ALL",
    ad_reached_countries: JSON.stringify([country]),
    fields: fields.join(","),
    limit: String(limit),
    access_token: token,
  });

  const response = await fetch(`https://graph.facebook.com/v18.0/ads_archive?${params}`);
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Meta API error: ${text}`);
  }
  const payload = await response.json();
  return (payload?.data || []) as AdSnapshot[];
}

async function callGemini(prompt: string, apiKey: string) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 1200 },
      }),
    }
  );

  const payload = await response.json();
  const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }
  return text as string;
}

async function callDeepSeek(prompt: string, apiKey: string) {
  const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
      max_tokens: 1200,
    }),
  });

  const payload = await response.json();
  const text = payload?.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("DeepSeek returned an empty response.");
  }
  return text as string;
}

function getMockResponse(keyword: string, country: string, adsAnalyzed: number): LiveAnalysisResponse {
  return {
    keyword,
    country,
    ads_analyzed: adsAnalyzed,
    analysis: {
      hook_pattern: "Rapid outcome promise + curiosity teaser",
      emotional_triggers: ["curiosity", "aspiration", "urgency"],
      offer_mechanism: "Free trial with quick win demo",
      funnel_stage: "TOF",
      creative_format: "Short UGC video with on-screen captions",
      cta_pattern: "Start free trial",
      market_awareness_level: "problem-aware",
      hook_breakdown: [
        "Leads with a time-bound outcome",
        "Uses a bold before/after contrast",
        "Mentions a surprising shortcut",
      ],
      emotional_drivers: [
        "Relief from overwhelm",
        "Desire for control and speed",
        "Fear of missing a competitive edge",
      ],
      offer_mechanics: [
        "Trial removes risk",
        "Stacks a bonus template",
        "Emphasizes quick setup",
      ],
      creative_strategy: [
        "Face-to-camera founder intro",
        "Screen recording proof",
        "Bold headline overlay",
      ],
      winning_pattern_summary: "Top ads consistently highlight a fast win, prove it with a demo, and push a low-friction trial CTA.",
    },
  };
}

type VercelRequest = {
  method?: string;
  headers: Record<string, string | string[]>;
  body?: unknown;
};

type VercelResponse = {
  status: (code: number) => VercelResponse;
  json: (payload: unknown) => VercelResponse;
  setHeader: (key: string, value: string) => VercelResponse;
  end: (data?: unknown) => void;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const ip = getClientIp(req);
  const rateLimitError = enforceRateLimit(ip);
  if (rateLimitError) {
    return res.status(429).json({ error: rateLimitError });
  }

  const body = (req.body as { keyword?: string; country?: string; limit?: number; fields?: string[] }) || {};
  const keyword = typeof body.keyword === "string" ? body.keyword.trim() : "";
  const country = (typeof body.country === "string" ? body.country : "US").toUpperCase();
  const limit = clampLimit(body?.limit);
  const fields = sanitizeFields(body?.fields);

  if (!keyword) {
    return res.status(400).json({ error: "Keyword is required." });
  }

  const metaToken = process.env.META_TOKEN;
  const geminiKey = process.env.GEMINI_KEY;
  const deepSeekKey = process.env.DEEPSEEK_KEY;

  if (!metaToken) {
    console.error("Missing META_TOKEN");
    return res.status(500).json({ error: "Missing META_TOKEN in environment." });
  }

  if (!geminiKey && !deepSeekKey) {
    console.error("Missing GEMINI_KEY and DEEPSEEK_KEY");
    return res.status(500).json({ error: "Missing GEMINI_KEY or DEEPSEEK_KEY in environment." });
  }

  try {
    const ads = await fetchMetaAds(keyword, country, limit, fields, metaToken);
    const compacted = compactAds(ads);

    if (process.env.MOCK_ANALYSIS === "true") {
      return res.status(200).json(getMockResponse(keyword, country, compacted.length));
    }

    const prompt = buildPrompt(keyword, compacted);

    let rawText: string | null = null;
    let analysis: LiveAdAnalysis | null = null;

    if (geminiKey) {
      try {
        rawText = await callGemini(prompt, geminiKey);
        analysis = extractJson(rawText) as LiveAdAnalysis | null;
      } catch (error) {
        console.error("Gemini error:", error);
        analysis = null;
      }
    }

    if (!analysis && deepSeekKey) {
      try {
        rawText = await callDeepSeek(prompt, deepSeekKey);
        analysis = extractJson(rawText) as LiveAdAnalysis | null;
      } catch (error) {
        console.error("DeepSeek error:", error);
        analysis = null;
      }
    }

    if (!analysis) {
      return res.status(500).json({ error: "AI response could not be parsed." });
    }

    const payload: LiveAnalysisResponse = {
      keyword,
      country,
      ads_analyzed: compacted.length,
      analysis,
    };

    return res.status(200).json(payload);
  } catch (error) {
    console.error("Handler error:", error);
    return res.status(500).json({ error: error instanceof Error ? error.message : "Internal server error" });
  }
}
