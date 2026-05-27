#!/usr/bin/env node
"use strict";

const http = require("http");
const fs   = require("fs");
const path = require("path");

// ── Load .env ─────────────────────────────────────────────────────────────────
const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*"?([^"#\n]*)"?\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

const PORT         = parseInt(process.env.API_PORT   || "3001", 10);
const META_TOKEN   = (process.env.META_TOKEN || "").trim();
const OLLAMA_URL   = process.env.OLLAMA_URL           || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL         || "llama3.2:3b";
const META_VER     = "v21.0";

const useAPI = !!META_TOKEN;

console.log(`\n🔍  Meta Ad Library Pro — Local API Server`);
console.log(`    Port:    ${PORT}`);
console.log(`    Model:   ${OLLAMA_MODEL}  (Ollama @ ${OLLAMA_URL})`);
console.log(`    Source:  ${useAPI ? "✅  Meta Ad Library API (token set)" : "🌐  Playwright scraper (no token — using public site)"}\n`);

// ── Lazy-load scraper ─────────────────────────────────────────────────────────
let _scraper = null;
function getScraper() {
  if (!_scraper) _scraper = require("./scraper.cjs");
  return _scraper;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function extractJson(text) {
  const first = text.indexOf("{");
  if (first === -1) return null;
  const last = text.lastIndexOf("}");
  // Try normal parse first
  if (last > first) {
    try { return JSON.parse(text.slice(first, last + 1)); } catch { /* fall through */ }
  }
  // Fallback: model sometimes omits the closing brace — append it and retry
  try { return JSON.parse(text.slice(first) + "}"); } catch { return null; }
}

function compactApiAd(raw) {
  return {
    page_name:    raw.page_name || "Unknown",
    body:         (raw.ad_creative_bodies        || []).map(s => s.trim().slice(0, 500)).filter(Boolean).slice(0, 2),
    titles:       (raw.ad_creative_link_titles   || []).map(s => s.trim().slice(0, 200)).filter(Boolean).slice(0, 2),
    captions:     (raw.ad_creative_link_captions || []).map(s => s.trim().slice(0, 200)).filter(Boolean).slice(0, 1),
    descriptions: (raw.ad_creative_link_descriptions || []).map(s => s.trim().slice(0, 200)).filter(Boolean).slice(0, 1),
    snapshot_url: raw.ad_snapshot_url            || "",
    impressions:  raw.impressions                || null,
    spend:        raw.spend                      || null,
    start_date:   raw.ad_delivery_start_time     || null,
    end_date:     raw.ad_delivery_stop_time      || null,
  };
}

function adsBlock(ads) {
  return ads.map((ad, i) => {
    const body  = ad.body.join(" | ") || "(no body)";
    const title = ad.titles?.join(" | ") || "";
    return `Ad ${i + 1} — ${ad.page_name}\nBody: ${body}${title ? `\nTitle: ${title}` : ""}`;
  }).join("\n\n");
}

function buildPatternPrompt(keyword, ads) {
  return `You analyze Meta ads for an Indian marketer.
Keyword: "${keyword}". ${ads.length} ads below.

Output ONLY JSON. Replace each empty array / empty string with REAL content.
NEVER echo back the field names, hints, or placeholders like "t1" or "h1".

Schema (fill every field with real values):
{
  "hook_pattern": "",
  "emotional_triggers": [],
  "offer_mechanism": "",
  "funnel_stage": "",
  "creative_format": "",
  "cta_pattern": "",
  "market_awareness_level": "",
  "hook_breakdown": [],
  "emotional_drivers": [],
  "offer_mechanics": [],
  "creative_strategy": [],
  "winning_pattern_summary": "",
  "ad_scores": []
}

Field guide:
- hook_pattern: ONE line on the dominant hook style (e.g. "Pain → solution with discount")
- emotional_triggers: 3-5 named triggers (curiosity, scarcity, social proof, fear, aspiration, etc.)
- offer_mechanism: how the offer is structured (e.g. "Limited 50% off + free shipping")
- funnel_stage: exactly one of: TOF, MOF, BOF
- creative_format: dominant format (UGC video / static / carousel / before-after)
- cta_pattern: e.g. "Shop Now with urgency"
- market_awareness_level: exactly one of: unaware, problem-aware, solution-aware, most-aware
- hook_breakdown: 3-5 specific opening lines/hooks seen in the ads
- emotional_drivers: 3-5 underlying drivers (self-improvement, vanity, FOMO, etc.)
- offer_mechanics: 3-5 mechanics (discount, bundle, free shipping, gift, urgency, etc.)
- creative_strategy: 3-5 creative tactics actually used
- winning_pattern_summary: 2-3 sentences on what makes the top ads work
- ad_scores: ONE entry per ad with shape {"index": N, "score": 0-100, "reason": "short"} — indices 1..${ads.length}

Ads:
${adsBlock(ads)}

JSON:`;
}

function buildRecommendationsPrompt(keyword, ads) {
  return `You coach an Indian marketer who wants to copy and beat the winning Meta ads below.
Keyword: "${keyword}". ${ads.length} reference ads below.

Output ONLY JSON. NEVER copy the field names or hints into your values. Write real, specific content.

Schema (replace each array with 5 real, concrete items written for an Indian audience):
{
  "key_insights": [],
  "what_to_implement": [],
  "improvements": [],
  "reel_ideas": [],
  "ad_copy_variations": [],
  "funnel_ideas": []
}

Field guide (use this to fill the arrays — but DO NOT echo these descriptions back as values):
- key_insights: 5 sharp observations about what makes these ads work
- what_to_implement: 5 concrete tactics the marketer should copy verbatim
- improvements: 5 ways the marketer could BEAT these ads
- reel_ideas: 5 specific 7-15 second Instagram reel / YouTube short concepts
- ad_copy_variations: 5 ready-to-use hooks or headlines, max 12 words each, plain English
- funnel_ideas: 3-5 funnel structures e.g. "Free quiz → WhatsApp DM → ₹99 trial → upsell"

Example value style (DO NOT copy these — write your own based on the ads):
- key_insights item: "All ads lead with a price drop instead of a benefit"
- reel_ideas item: "Before/after split-screen of skin with text overlay 'Day 1 vs Day 14'"
- ad_copy_variations item: "Lose 5 kg in 30 days — no gym, no diet"

Rules:
- Every array MUST have at least 3 specific, concrete items grounded in what the ads actually do.
- Use ₹ for prices. Write in plain English (light Hinglish OK).
- NEVER write placeholders like "i1", "t1", "Reel idea 1:", or repeat the field description.

Ads:
${adsBlock(ads)}

JSON:`;
}

function buildSingleAdPrompt(ad) {
  const parts = [
    `Advertiser: ${ad.advertiser_name}`,
    ad.headline  ? `Headline: ${ad.headline}` : null,
    ad.ad_copy   ? `Ad Copy: ${ad.ad_copy}`   : null,
    ad.cta       ? `CTA: ${ad.cta}`           : null,
    ad.creative_type ? `Creative Type: ${ad.creative_type}` : null,
    ad.landing_page_url ? `Landing Page: ${ad.landing_page_url}` : null,
  ].filter(Boolean).join("\n");

  return `You are a Meta Ads creative intelligence engine.
Analyze this single ad deeply and return ONLY valid JSON — no markdown fences, no explanation.

Required schema:
{
  "hook_pattern": "one-line description of the hook style used",
  "emotional_triggers": ["trigger1", "trigger2", "trigger3"],
  "offer_mechanism": "how the offer is structured",
  "funnel_stage": "TOF or MOF or BOF",
  "creative_format": "format description (UGC video, static image, etc.)",
  "cta_pattern": "description of the CTA approach",
  "market_awareness_level": "unaware / problem-aware / solution-aware / most-aware",
  "hook_breakdown": ["what makes the hook work point 1", "point2", "point3"],
  "emotional_drivers": ["driver1", "driver2", "driver3"],
  "offer_mechanics": ["mechanic1", "mechanic2"],
  "creative_strategy": ["strategy point 1", "strategy point 2"],
  "winning_pattern_summary": "2-3 sentence breakdown of what this ad does well and why it works",
  "improvement_suggestions": ["suggestion1", "suggestion2", "suggestion3"],
  "overall_score": 75
}

Ad:
${parts}

JSON:`;
}

async function handleAnalyzeSingle(reqBody) {
  const { advertiser_name, ad_copy, headline, cta, creative_type, landing_page_url } = reqBody;
  if (!advertiser_name && !ad_copy && !headline) {
    const e = new Error("At least advertiser_name, headline or ad_copy is required");
    e.status = 400;
    throw e;
  }

  console.log(`→ [analyze-single] advertiser="${advertiser_name}"`);
  const prompt   = buildSingleAdPrompt({ advertiser_name, ad_copy, headline, cta, creative_type, landing_page_url });
  const rawText  = await callOllama(prompt);
  const analysis = extractJson(rawText);

  console.log(`  Ollama: ${analysis ? "✅  parsed" : "⚠️  parse failed"}`);
  return {
    analysis: analysis || null,
    ...(analysis ? {} : { raw_ollama: rawText.slice(0, 800) }),
  };
}

async function fetchViaAPI(keyword, country, limit) {
  const params = new URLSearchParams({
    search_terms: keyword,
    ad_type: "ALL",
    ad_reached_countries: JSON.stringify([country]),
    fields: [
      "ad_creative_bodies", "ad_creative_link_titles",
      "ad_creative_link_captions", "ad_creative_link_descriptions",
      "page_name", "ad_snapshot_url", "impressions", "spend",
      "ad_delivery_start_time", "ad_delivery_stop_time",
    ].join(","),
    limit: String(Math.min(Math.max(limit, 1), 20)),
    access_token: META_TOKEN,
  });

  const res  = await fetch(`https://graph.facebook.com/${META_VER}/ads_archive?${params}`);
  const data = await res.json();

  if (!res.ok || data.error) {
    const msg = data?.error?.message || `HTTP ${res.status}`;
    const e = new Error(`Meta API: ${msg}`);
    e.status = 502;
    throw e;
  }
  return (data.data || []).map(compactApiAd);
}

async function fetchViaScraper(keyword, country, limit) {
  const { scrapeMetaAdLibrary } = getScraper();
  return scrapeMetaAdLibrary(keyword, country, limit);
}

async function callOllama(prompt, numPredict = -1, jsonMode = false) {
  const body = {
    model: OLLAMA_MODEL,
    messages: [{ role: "user", content: prompt }],
    stream: false,
    options: { temperature: 0.2, num_predict: numPredict },
  };
  if (jsonMode) body.format = "json";

  const res = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const txt = await res.text();
    const e = new Error(`Ollama ${res.status}: ${txt.slice(0, 200)}`);
    e.status = 502;
    throw e;
  }
  const data = await res.json();
  return data.message?.content || "";
}

async function handleAnalyze(reqBody) {
  const keyword = (reqBody.keyword || "").trim();
  const country = (reqBody.country || "US").toUpperCase();
  const limit   = Math.min(Math.max(parseInt(reqBody.limit) || 8, 1), 20);

  if (!keyword) {
    const e = new Error("keyword is required");
    e.status = 400;
    throw e;
  }

  console.log(`→ [analyze] keyword="${keyword}" country=${country} limit=${limit} source=${useAPI ? "API" : "scraper"}`);

  // Fetch ads (API or scraper)
  const ads = useAPI
    ? await fetchViaAPI(keyword, country, limit)
    : await fetchViaScraper(keyword, country, limit);

  console.log(`  fetched ${ads.length} ads`);

  if (ads.length === 0) {
    return { keyword, country, ads_analyzed: 0, ads: [],
             analysis: null, message: "No ads found for this keyword/country." };
  }

  // Two sequential calls — smaller schemas help 3B model emit complete JSON
  const patternRaw = await callOllama(buildPatternPrompt(keyword, ads));
  const pattern    = extractJson(patternRaw);
  console.log(`  Ollama pattern: ${pattern ? "✅ parsed" : "⚠️ failed"}`);

  const recsRaw = await callOllama(buildRecommendationsPrompt(keyword, ads));
  const recs    = extractJson(recsRaw);
  console.log(`  Ollama recs:    ${recs ? "✅ parsed" : "⚠️ failed"}`);

  const analysis = (pattern || recs) ? { ...(pattern || {}), ...(recs || {}) } : null;

  return {
    keyword,
    country,
    ads_analyzed: ads.length,
    ads,
    analysis,
    ...(analysis ? {} : { raw_ollama: (patternRaw || recsRaw || "").slice(0, 600) }),
  };
}

// ── Brand / keyword suggestions (curated, India-first) ───────────────────────
const SUGGESTIONS = [
  // India D2C & e-com
  "Nykaa", "Mamaearth", "boAt", "Lenskart", "Wakefit", "Sleepy Owl", "Bewakoof",
  "Cultsport", "MyGlamm", "Plum Goodness", "Sugar Cosmetics", "WOW Skin Science",
  "The Whole Truth", "Yoga Bar", "RAGE Coffee", "BlueTokai", "Slurrp Farm",
  // India fintech / app
  "CRED", "Razorpay", "Zerodha", "Groww", "Upstox", "Paytm", "PhonePe",
  "Khatabook", "Jupiter", "Fi Money", "slice", "INDmoney",
  // India delivery / services
  "Zomato", "Swiggy", "BlinkIt", "Zepto", "BigBasket", "Dunzo", "Ola", "Uber India",
  "Urban Company", "MakeMyTrip", "ixigo", "Yatra",
  // India edtech / coaching
  "Unacademy", "BYJU'S", "Vedantu", "PhysicsWallah", "upGrad", "Scaler",
  "Cuemath", "WhiteHat Jr", "Coding Ninjas",
  // India health / fitness
  "HealthifyMe", "cure.fit", "Curefit", "Pharmeasy", "1mg", "Practo", "Tata 1mg",
  // Global
  "Nike", "Adidas", "Shopify", "Notion", "Canva", "ClickFunnels", "HubSpot",
  // Generic niches
  "weight loss India", "fitness coaching", "personal finance course",
  "real estate Mumbai", "online cooking class", "yoga for women",
  "Instagram growth", "dropshipping India", "Amazon FBA India",
  "stock market course", "digital marketing course", "freelancing course",
  "skincare for men", "haircare ayurvedic", "ayurvedic supplements",
];

function suggestionsFor(query) {
  const q = (query || "").trim().toLowerCase();
  if (!q) return SUGGESTIONS.slice(0, 10);
  // 1) starts-with wins
  const starts = SUGGESTIONS.filter((s) => s.toLowerCase().startsWith(q));
  // 2) then contains
  const contains = SUGGESTIONS.filter(
    (s) => !s.toLowerCase().startsWith(q) && s.toLowerCase().includes(q)
  );
  return [...starts, ...contains].slice(0, 10);
}

// ── HTTP Server ───────────────────────────────────────────────────────────────
const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin",  "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Content-Type", "application/json");

  if (req.method === "OPTIONS") { res.writeHead(204); res.end(); return; }

  if (req.method === "GET" && (req.url === "/health" || req.url === "/api/health")) {
    res.end(JSON.stringify({ ok: true, model: OLLAMA_MODEL, source: useAPI ? "api" : "scraper" }));
    return;
  }

  if (req.method === "GET" && req.url.startsWith("/api/suggest")) {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const q = url.searchParams.get("q") || "";
    res.end(JSON.stringify({ suggestions: suggestionsFor(q) }));
    return;
  }

  if (req.method === "POST" && req.url === "/api/analyze") {
    let raw = "";
    req.on("data", chunk => { raw += chunk; });
    req.on("end", async () => {
      try {
        const body   = JSON.parse(raw || "{}");
        const result = await handleAnalyze(body);
        res.end(JSON.stringify(result));
      } catch (e) {
        res.writeHead(e.status || 500);
        res.end(JSON.stringify({ error: e.message }));
      }
    });
    return;
  }

  if (req.method === "POST" && req.url === "/api/analyze-single") {
    let raw = "";
    req.on("data", chunk => { raw += chunk; });
    req.on("end", async () => {
      try {
        const body   = JSON.parse(raw || "{}");
        const result = await handleAnalyzeSingle(body);
        res.end(JSON.stringify(result));
      } catch (e) {
        res.writeHead(e.status || 500);
        res.end(JSON.stringify({ error: e.message }));
      }
    });
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: "not found" }));
});

server.listen(PORT, () => {
  console.log(`✅  API ready → http://localhost:${PORT}/api/analyze\n`);
});
