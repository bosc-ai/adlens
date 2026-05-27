import type { SavedInspirationAd, AdSnapshotCard, AdScore } from "./types";

const KEY = "adlens:inspiration";

export function loadInspiration(): SavedInspirationAd[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persist(items: SavedInspirationAd[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent("adlens:inspiration-changed"));
}

export function isSaved(id: string): boolean {
  return loadInspiration().some((a) => a.id === id);
}

export function saveAd(
  ad: AdSnapshotCard,
  opts: { keyword?: string; score?: AdScore | null; note?: string } = {}
): SavedInspirationAd {
  const items = loadInspiration();
  const id = ad.lib_id || `${ad.page_name}-${ad.start_date || ""}-${ad.body?.[0]?.slice(0, 40) || ""}`;
  if (items.some((a) => a.id === id)) {
    return items.find((a) => a.id === id)!;
  }

  const saved: SavedInspirationAd = {
    id,
    saved_at: new Date().toISOString(),
    page_name: ad.page_name,
    body: ad.body || [],
    media_url: ad.media_url || "",
    logo_url: ad.logo_url || "",
    is_video: !!ad.is_video,
    is_carousel: !!ad.is_carousel,
    start_date: ad.start_date,
    score: opts.score?.score,
    score_reason: opts.score?.reason,
    keyword: opts.keyword,
    note: opts.note,
  };

  persist([saved, ...items]);
  return saved;
}

export function removeAd(id: string): void {
  persist(loadInspiration().filter((a) => a.id !== id));
}

export function updateNote(id: string, note: string): void {
  const items = loadInspiration().map((a) => (a.id === id ? { ...a, note } : a));
  persist(items);
}

export function clearAll(): void {
  persist([]);
}
