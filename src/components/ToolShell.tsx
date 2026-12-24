"use client";
import Link from "next/link";
import { ArrowLeft, Lock, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { consumeUsage, getUsageState } from "@/lib/appState";
import { useLang } from "@/lib/i18n";
import { TOOLS } from "@/data/tools";
import ToolGuide from "@/components/ToolGuide";

interface ToolShellProps {
  title: string;
  description: string;
  offlineReady: boolean;
  children: React.ReactNode;
}

const IGNORE_BTN_RE =
  /^(copy|copied|swap|add|mark|✓ paid|collected|not collected|refresh|nuban|iban|🇳🇬|🌍|instagram|whatsapp dp|passport|youtube)/i;

export default function ToolShell({ title, description, children }: ToolShellProps) {
  const [isPro, setIsPro] = useState(false);
  const [remaining, setRemaining] = useState(5);
  const [shareUrl, setShareUrl] = useState("");
  const { t } = useLang();

  const adsClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const adsSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT;
  const matchedTool = TOOLS.find((item) => item.name === title);

  useEffect(() => {
    setShareUrl(window.location.href);
    const refresh = () => {
      const s = getUsageState();
      setIsPro(s.isPro);
      setRemaining(s.remaining);
    };
    refresh();
    window.addEventListener("ht-usage-updated", refresh);
    return () => window.removeEventListener("ht-usage-updated", refresh);
  }, []);

  useEffect(() => {
    if (isPro || !adsClient || !adsSlot) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    } catch {
      // Ignore until AdSense script initializes
    }
  }, [isPro, adsClient, adsSlot]);

  const handleToolAction = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isPro) return;
    const target = e.target as HTMLElement | null;
    const btn = target?.closest("button");
    if (!btn || btn.disabled) return;
    const label = (btn.textContent || "").trim();
    if (!label || IGNORE_BTN_RE.test(label)) return;
    consumeUsage();
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLDivElement>) => {
    if (isPro) return;
    const target = e.target as HTMLInputElement | null;
    if (
      target?.type === "file" &&
      target.files?.length &&
      (matchedTool?.slug === "fake-receipt-checker" || matchedTool?.slug === "whatsapp-status-downloader")
    ) {
      consumeUsage();
    }
  };

  const waShare = `https://wa.me/?text=${encodeURIComponent(
    `Check out this free "${title}" tool on Hustler Tools: ${shareUrl}`
  )}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:underline">
          <ArrowLeft className="h-4 w-4" /> {t.allTools}
        </Link>
        <div className="flex items-center gap-2">
          {shareUrl && (
            <a
              href={waShare}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <Share2 className="h-3 w-3" /> {t.shareWa}
            </a>
          )}
          {!isPro && (
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
              {remaining}/5 {t.leftToday}
            </span>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-7">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{title}</h1>
        <p className="mt-1.5 text-sm text-slate-600">{description}</p>

        {!isPro && remaining === 0 ? (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5 text-center">
            <Lock className="mx-auto h-7 w-7 text-amber-600" />
            <h2 className="mt-2 text-base font-bold text-slate-900">{t.limitTitle}</h2>
            <p className="mt-1 text-sm text-slate-600">{t.limitDesc}</p>
            <Link
              href="/pricing"
              className="mt-4 inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              {t.unlockBtn} — $3/mo
            </Link>
          </div>
        ) : (
          <div className="mt-6" onClickCapture={handleToolAction} onChangeCapture={handleFilePick}>
            {children}
          </div>
        )}
      </div>

      <ToolGuide title={title} categoryId={matchedTool?.categoryId || "everyday"} />

      {!isPro && (
        adsClient && adsSlot ? (
          <ins
            className="adsbygoogle block min-h-[90px] w-full overflow-hidden rounded-xl"
            data-ad-client={adsClient}
            data-ad-slot={adsSlot}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        ) : (
          <div
            aria-label="Advertisement"
            className="flex min-h-[90px] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-100/70 p-4 text-center text-xs text-slate-400"
          >
            Ad Space (Google AdSense) — Removed automatically on Pro Plan
          </div>
        )
      )}
    </div>
  );
}