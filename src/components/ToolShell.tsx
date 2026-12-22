"use client";
import Link from "next/link";
import { ArrowLeft, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";
import { TOOLS } from "@/data/tools";
import ToolGuide from "@/components/ToolGuide";

interface ToolShellProps {
  title: string;
  description: string;
  offlineReady: boolean;
  children: React.ReactNode;
}

export default function ToolShell({ title, description, children }: ToolShellProps) {
  const [shareUrl, setShareUrl] = useState("");
  const { t } = useLang();

  const adsClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const adsSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT;
  const matchedTool = TOOLS.find((item) => item.name === title);

  useEffect(() => {
    setShareUrl(window.location.href);
  }, []);

  useEffect(() => {
    if (!adsClient || !adsSlot) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    } catch {
      // Ignore until AdSense script initializes
    }
  }, [adsClient, adsSlot]);

  const waShare = `https://wa.me/?text=${encodeURIComponent(
    `Check out this free "${title}" tool on Hustler Tools: ${shareUrl}`
  )}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:underline">
          <ArrowLeft className="h-4 w-4" /> {t.allTools}
        </Link>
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
      </div>

      <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-7">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{title}</h1>
        <p className="mt-1.5 text-sm text-slate-600">{description}</p>
        <div className="mt-6">{children}</div>
      </div>

      <ToolGuide title={title} categoryId={matchedTool?.categoryId || "everyday"} />

      {adsClient && adsSlot ? (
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
          Ad Space (Google AdSense)
        </div>
      )}
    </div>
  );
}