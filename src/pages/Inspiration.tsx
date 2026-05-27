import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { Bookmark, Trash2, Play, Images, Layers, Calendar, StickyNote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { loadInspiration, removeAd, updateNote, clearAll } from "@/lib/inspirationStore";
import type { SavedInspirationAd } from "@/lib/types";

function ScorePill({ score }: { score?: number }) {
  if (typeof score !== "number") return null;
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

function SavedAdCard({ ad, onRemove, onSaveNote }: {
  ad: SavedInspirationAd;
  onRemove: (id: string) => void;
  onSaveNote: (id: string, note: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(ad.note || "");

  const mainText = ad.body[0] || "(no copy saved)";
  const initials = (ad.page_name || "?").split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden flex flex-col">
      <div className="relative bg-zinc-100 dark:bg-zinc-800 aspect-[4/3] overflow-hidden">
        {ad.media_url ? (
          ad.is_video ? (
            <video src={ad.media_url} controls preload="metadata" className="w-full h-full object-cover" />
          ) : (
            <img src={ad.media_url} alt={ad.page_name} className="w-full h-full object-cover"
                 onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
          )
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-zinc-400 dark:text-zinc-600">
            <Images className="h-10 w-10" />
            <span className="text-xs">No preview</span>
          </div>
        )}
        {ad.is_video && (
          <div className="absolute top-2 left-2 bg-black/70 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
            <Play className="h-2.5 w-2.5 fill-white" /> VIDEO
          </div>
        )}
        {ad.is_carousel && (
          <div className="absolute top-2 right-2 bg-black/70 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
            <Layers className="h-2.5 w-2.5" /> CAROUSEL
          </div>
        )}
        {typeof ad.score === "number" && (
          <div className="absolute bottom-2 left-2">
            <ScorePill score={ad.score} />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2.5 px-4 pt-3 pb-2">
        {ad.logo_url ? (
          <img src={ad.logo_url} alt={ad.page_name}
               className="h-8 w-8 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
               onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
        ) : (
          <div className="h-8 w-8 rounded-full bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-xs font-bold text-zinc-600 dark:text-zinc-300 shrink-0">
            {initials}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold truncate text-zinc-900 dark:text-zinc-100">{ad.page_name}</p>
          <p className="text-[11px] text-zinc-500">
            Saved {new Date(ad.saved_at).toLocaleDateString()}{ad.keyword ? ` · ${ad.keyword}` : ""}
          </p>
        </div>
        <button
          onClick={() => onRemove(ad.id)}
          className="shrink-0 text-zinc-400 hover:text-red-500 transition-colors"
          title="Remove from inspiration"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="px-4 pb-3 flex-1 space-y-2">
        <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed line-clamp-4">
          {mainText}
        </p>
        {ad.score_reason && (
          <p className="text-[11px] text-zinc-500 italic leading-relaxed">
            AI: {ad.score_reason}
          </p>
        )}
      </div>

      <div className="px-4 pb-4 pt-1 border-t border-zinc-100 dark:border-zinc-800">
        {editing ? (
          <div className="space-y-2 pt-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="What did you learn from this ad?"
              rows={3}
              className="w-full text-xs p-2 rounded-md bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={() => { onSaveNote(ad.id, draft); setEditing(false); }}>
                Save note
              </Button>
              <Button size="sm" variant="ghost" onClick={() => { setDraft(ad.note || ""); setEditing(false); }}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="w-full flex items-start gap-2 pt-2 text-left group"
          >
            <StickyNote className="h-3.5 w-3.5 text-zinc-400 mt-0.5 shrink-0" />
            <span className="text-xs text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-300 transition-colors leading-relaxed">
              {ad.note || "Add your note — what to learn / borrow from this ad…"}
            </span>
          </button>
        )}
        {ad.start_date && (
          <div className="flex items-center gap-1 text-[11px] text-zinc-400 mt-2">
            <Calendar className="h-3 w-3" /> Live from {ad.start_date}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Inspiration() {
  const [items, setItems] = useState<SavedInspirationAd[]>([]);

  useEffect(() => {
    const refresh = () => setItems(loadInspiration());
    refresh();
    window.addEventListener("adlens:inspiration-changed", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("adlens:inspiration-changed", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const handleRemove = (id: string) => removeAd(id);
  const handleSaveNote = (id: string, note: string) => updateNote(id, note);
  const handleClear = () => {
    if (confirm("Clear your entire inspiration vault? This cannot be undone.")) clearAll();
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Header />
      <main className="container max-w-6xl py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <Bookmark className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                Inspiration Vault
              </h1>
              <p className="text-xs text-zinc-500">
                Your hand-picked best ads. {items.length} saved.
              </p>
            </div>
          </div>
          {items.length > 0 && (
            <Button variant="ghost" size="sm" onClick={handleClear} className="text-red-500 hover:text-red-600">
              <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Clear all
            </Button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="text-center py-24">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 mb-4">
              <Bookmark className="h-6 w-6 text-zinc-400" />
            </div>
            <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200 mb-1">
              No saved ads yet
            </h2>
            <p className="text-sm text-zinc-400 max-w-sm mx-auto">
              Search the Meta Ad Library and tap the bookmark on any ad you want to learn from.
              Add a note about what you'll borrow from it.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {items.map((ad) => (
              <SavedAdCard key={ad.id} ad={ad} onRemove={handleRemove} onSaveNote={handleSaveNote} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
