#!/usr/bin/env node
"use strict";

const { chromium } = require("playwright-chromium");

const JUNK_BODY = [
  /^AD\./i,
  /^\d+:\d+\s*\/\s*\d+:\d+$/,
  /^see (ad|summary) details$/i,
  /^about this ad$/i,
  /^hide info$/i,
  /^active$/i,
  /^inactive$/i,
  /^sponsored$/i,
  /^platforms$/i,
  /^eu transparency$/i,
];

function isJunk(line) {
  if (!line || line.length < 4) return true;
  return JUNK_BODY.some((p) => p.test(line.trim()));
}

function cleanBody(lines) {
  return lines.map((l) => l.trim()).filter((l) => l && !isJunk(l)).slice(0, 3);
}

async function scrapeMetaAdLibrary(keyword, country = "US", limit = 8) {
  const url =
    `https://www.facebook.com/ads/library/` +
    `?active_status=active&ad_type=all` +
    `&country=${encodeURIComponent(country)}` +
    `&q=${encodeURIComponent(keyword)}` +
    `&search_type=keyword_unordered`;

  const browser = await chromium.launch({ headless: true });

  try {
    const ctx = await browser.newContext({
      locale: "en-US",
      extraHTTPHeaders: { "Accept-Language": "en-US,en;q=0.9" },
      userAgent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 " +
        "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    });

    const page = await ctx.newPage();

    // Capture video URLs from network responses before navigation
    const videoUrls = new Map(); // libId -> video url
    page.on("response", async (resp) => {
      const ct = resp.headers()["content-type"] || "";
      if (ct.includes("video/mp4") || ct.includes("video/webm")) {
        videoUrls.set("latest", resp.url());
      }
    });

    await page.goto(url, { waitUntil: "networkidle", timeout: 35000 });
    await page.waitForTimeout(4000);

    // Scroll to lazy-load more ads and images
    for (let i = 0; i < 3; i++) {
      await page.evaluate(() => window.scrollBy(0, 1200));
      await page.waitForTimeout(1200);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(1000);

    const rawAds = await page.evaluate((maxAds) => {
      const seen    = new Set();
      const results = [];

      const sponsoredSpans = [...document.querySelectorAll("span")].filter(
        (s) => s.textContent.trim() === "Sponsored"
      );

      for (const sp of sponsoredSpans) {
        if (results.length >= maxAds * 2) break; // over-collect, dedup later

        // Walk up to card container that includes Library ID metadata
        let card = sp;
        for (let i = 0; i < 22; i++) {
          card = card.parentElement;
          if (!card) break;
          if (card.innerText && card.innerText.includes("Library ID:")) break;
        }
        if (!card) continue;

        const text  = card.innerText || "";
        const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

        // Library ID — de-duplicate
        const libMatch = text.match(/Library ID:\s*(\d+)/);
        const libId    = libMatch ? libMatch[1] : "";
        if (!libId || seen.has(libId)) continue;
        seen.add(libId);

        // Page name = line before "Sponsored"
        const spIdx    = lines.indexOf("Sponsored");
        const pageName = spIdx > 0 ? lines[spIdx - 1] : "";

        // Start date
        const dateMatch = text.match(/Started running on\s+([^\n]+)/);
        const startDate  = dateMatch ? dateMatch[1].trim() : null;

        // Ad body = lines between "Sponsored" and the metadata block
        const afterSp   = lines.slice(spIdx + 1);
        const metaStart = afterSp.findIndex(
          (l) => l.startsWith("Library ID") || l.startsWith("Started running") || l === "Active" || l === "Inactive"
        );
        const bodyLines = metaStart > 0 ? afterSp.slice(0, metaStart) : afterSp.slice(0, 6);

        // --- Creative media ---
        // Profile pic: small circular image (width ~30px)
        // Ad creative: larger image (width > 100px)
        const allImgs = [...card.querySelectorAll("img")]
          .map((img) => ({
            src:  img.src || img.currentSrc || "",
            w:    img.width || img.naturalWidth || 0,
            h:    img.height || img.naturalHeight || 0,
          }))
          .filter((i) => i.src.startsWith("http") && i.w > 0);

        // Separate profile pic (small) from creative (large)
        const profileImg = allImgs.find((i) => i.w <= 60) || null;
        const creativeImgs = allImgs.filter((i) => i.w > 100);

        // Videos
        const videoEls = [...card.querySelectorAll("video")].map((v) => ({
          src: v.src || v.currentSrc || "",
          poster: v.poster || "",
        }));

        // Page logo (try the small circular avatar image)
        const logoUrl = profileImg?.src || "";

        // Primary creative
        let mediaUrl  = "";
        let mediaType = "image";

        if (videoEls.length > 0 && (videoEls[0].src || videoEls[0].poster)) {
          mediaType = "video";
          mediaUrl  = videoEls[0].src || videoEls[0].poster;
        } else if (creativeImgs.length > 0) {
          mediaUrl = creativeImgs[0].src;
        }

        // All creative images (for carousel detection)
        const allCreativeUrls = creativeImgs.map((i) => i.src);

        results.push({
          pageName,
          libId,
          startDate,
          bodyLines,
          logoUrl,
          mediaUrl,
          mediaType,
          allCreativeUrls,
          isVideo:   videoEls.length > 0,
          isCarousel: creativeImgs.length > 1,
        });
      }

      return results;
    }, limit);

    // Post-process & clean
    const ads = rawAds.slice(0, limit).map((raw) => ({
      page_name:         raw.pageName || "Unknown",
      body:              cleanBody(raw.bodyLines),
      titles:            [],
      captions:          [],
      descriptions:      [],
      snapshot_url:      `https://www.facebook.com/ads/library/?id=${raw.libId}`,
      logo_url:          raw.logoUrl || "",
      media_url:         raw.mediaUrl || "",
      media_type:        raw.mediaType || "image",
      all_creative_urls: raw.allCreativeUrls || [],
      is_video:          raw.isVideo || false,
      is_carousel:       raw.isCarousel || false,
      impressions:       null,
      spend:             null,
      start_date:        raw.startDate || null,
      end_date:          null,
      lib_id:            raw.libId,
    }));

    return ads;
  } finally {
    await browser.close();
  }
}

module.exports = { scrapeMetaAdLibrary };
