"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search, Zap, Star, Clock, Wrench, Lock, ShieldAlert, ScanSearch, PhoneCall, Landmark, FileText,
  FileType, FileOutput, Images, FilePlus, ScanText, Files, Scissors, Minimize2, Unlock, BadgeCheck,
  Eraser, Shrink, Maximize, RefreshCw, Sparkles, SpellCheck, Hash, PenTool, ListFilter,
  ClipboardCheck, ReceiptText, BadgeDollarSign, Lightbulb, Palette, UserCheck, MailCheck, TrendingUp, Calculator,
  Percent, PiggyBank, ArrowLeftRight, Link2, MessageSquareText, Download, Fuel, Sun, QrCode, KeyRound, Calendar, Heart,
  Languages, Globe, MessageCircle
} from "lucide-react";
import { CATEGORIES, TOOLS } from "@/data/tools";
import { useLang } from "@/lib/i18n";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Lock, ShieldAlert, ScanSearch, PhoneCall, Landmark, FileText, FileType, FileOutput, Images, FilePlus,
  ScanText, Files, Scissors, Minimize2, Unlock, BadgeCheck, Eraser, Shrink, Maximize, RefreshCw,
  Sparkles, SpellCheck, Hash, PenTool, ListFilter, ClipboardCheck, ReceiptText, BadgeDollarSign,
  Lightbulb, Palette, UserCheck, MailCheck, TrendingUp, Calculator, Percent, PiggyBank, ArrowLeftRight,
  Link2, MessageSquareText, Download, Fuel, Sun, QrCode, KeyRound, Calendar, Heart, Languages, Globe, MessageCircle,
};

function DynamicIcon({ name }: { name: string }) {
  const IconComp = ICON_MAP[name] || Wrench;
  return <IconComp className="h-5 w-5 text-emerald-600" />;
}

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const { t, catTitles } = useLang();

  useEffect(() => {
    try {
      const f = JSON.parse(localStorage.getItem("ht_favorites") || "[]");
      const r = JSON.parse(localStorage.getItem("ht_recent") || "[]");
      if (Array.isArray(f)) setFavorites(f);
      if (Array.isArray(r)) setRecent(r);
    } catch {
      // Ignore storage error
    }
  }, []);

  const toggleFavorite = (slug: string) => {
    const next = favorites.includes(slug) ? favorites.filter((s) => s !== slug) : [slug, ...favorites];
    setFavorites(next);
    localStorage.setItem("ht_favorites", JSON.stringify(next));
  };

  const recordRecent = (slug: string) => {
    const next = [slug, ...recent.filter((s) => s !== slug)].slice(0, 4);
    setRecent(next);
    localStorage.setItem("ht_recent", JSON.stringify(next));
  };

  const pinnedTools = useMemo(() => TOOLS.filter((tool) => favorites.includes(tool.slug)), [favorites]);
  const recentTools = useMemo(
    () => recent.map((slug) => TOOLS.find((tool) => tool.slug === slug)).filter(Boolean) as typeof TOOLS,
    [recent]
  );

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      const matchesCat = selectedCategory === "all" || tool.categoryId === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [query, selectedCategory]);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-br from-emerald-600 to-emerald-800 px-5 py-9 text-white shadow-md sm:px-10 sm:py-12">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <Zap className="h-3.5 w-3.5" /> {t.heroBadge}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{t.heroTitle}</h1>
          <p className="mt-2 text-sm text-emerald-50 sm:text-base">{t.heroSub}</p>
          <div className="relative mt-6">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-2xl border-0 bg-white py-3.5 pl-12 pr-4 text-sm text-slate-900 shadow-lg outline-none placeholder:text-slate-400 focus:ring-4 focus:ring-emerald-300"
            />
          </div>
        </div>
      </section>

      {!query && (pinnedTools.length > 0 || recentTools.length > 0) && (
        <section className="space-y-4 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          {pinnedTools.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-amber-600">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" /> {t.pinned}
              </div>
              <div className="flex flex-wrap gap-2">
                {pinnedTools.map((tool) => (
                  <Link key={tool.slug} href={`/tools/${tool.slug}`} onClick={() => recordRecent(tool.slug)} className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-slate-800">
                    {tool.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
          {recentTools.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-emerald-700">
                <Clock className="h-3.5 w-3.5" /> {t.recent}
              </div>
              <div className="flex flex-wrap gap-2">
                {recentTools.map((tool) => (
                  <Link key={tool.slug} href={`/tools/${tool.slug}`} className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900">
                    {tool.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <section className="flex gap-2 overflow-x-auto pb-1">
        <button type="button" onClick={() => setSelectedCategory("all")} className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${selectedCategory === "all" ? "bg-emerald-600 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-700"}`}>
          {t.allTools} ({TOOLS.length})
        </button>
        {CATEGORIES.map((cat) => (
          <button type="button" key={cat.id} onClick={() => setSelectedCategory(cat.id)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${selectedCategory === cat.id ? "bg-emerald-600 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-700"}`}>
            {cat.emoji} {catTitles[cat.id] || cat.title}
          </button>
        ))}
      </section>

      {filteredTools.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-semibold text-slate-700">{t.noMatch} &ldquo;{query}&rdquo;</p>
          <button type="button" onClick={() => { setQuery(""); setSelectedCategory("all"); }} className="mt-3 text-sm font-bold text-emerald-600 hover:underline">{t.showAll}</button>
        </div>
      ) : (
        <div className="space-y-10">
          {CATEGORIES.filter((c) => (selectedCategory === "all" || selectedCategory === c.id) && filteredTools.some((item) => item.categoryId === c.id)).map((cat) => {
            const catTools = filteredTools.filter((item) => item.categoryId === cat.id);
            return (
              <section key={cat.id} className="space-y-4">
                <div className="flex items-baseline justify-between border-b border-slate-200 pb-2">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">{cat.emoji} {catTitles[cat.id] || cat.title}</h2>
                    <p className="text-xs text-slate-500">{cat.description}</p>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700">{catTools.length} {t.toolsCount}</span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {catTools.map((tool) => {
                    const isPinned = favorites.includes(tool.slug);
                    return (
                      <div key={tool.slug} className="group relative flex items-start rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md">
                        <Link href={`/tools/${tool.slug}`} onClick={() => recordRecent(tool.slug)} className="flex min-w-0 flex-1 items-start gap-3.5 pr-7">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 group-hover:bg-emerald-100">
                            <DynamicIcon name={tool.icon} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="truncate text-sm font-bold text-slate-900 group-hover:text-emerald-700">{tool.name}</h3>
                            <p className="mt-1 line-clamp-2 text-xs text-slate-500">{tool.description}</p>
                          </div>
                        </Link>
                        <button type="button" aria-label={isPinned ? "Unpin tool" : "Pin tool"} onClick={() => toggleFavorite(tool.slug)} className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-300 hover:bg-amber-50 hover:text-amber-500">
                          <Star className={`h-4 w-4 ${isPinned ? "fill-amber-400 text-amber-500" : ""}`} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}