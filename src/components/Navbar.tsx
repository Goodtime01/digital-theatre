"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Zap, Crown, Infinity as InfinityIcon, LogIn, LogOut, Cloud } from "lucide-react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import { restoreCloudToLocal, syncLocalToCloud } from "@/lib/cloudSync";
import { LANG_LABELS, LangCode, setAppLang, useLang } from "@/lib/i18n";
import { CURRENCIES, CurrencyCode, detectDefaultCurrency, getUsageState } from "@/lib/appState";
import { fetchWithTimeout, isNativeAppShell } from "@/lib/browserUtils";

export default function Navbar() {
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");
  const [usage, setUsage] = useState({ used: 0, limit: 5, isPro: false, isOwner: false, remaining: 5 });
  const [user, setUser] = useState<User | null>(null);
  const { lang, t } = useLang();

  useEffect(() => {
    setCurrency(detectDefaultCurrency());
    setUsage(getUsageState());
    const onUsage = () => setUsage(getUsageState());
    window.addEventListener("ht-usage-updated", onUsage);

    let unsub = () => {};
    if (isFirebaseConfigured && auth) {
      unsub = onAuthStateChanged(auth, async (u) => {
        setUser(u);
        if (u) {
          await restoreCloudToLocal(u.uid);
          if (u.email) {
            try {
              const res = await fetchWithTimeout(`/api/billing/paystack?email=${encodeURIComponent(u.email)}`, {}, 8000);
              const data = await res.json();
              if (data.owner) {
                localStorage.setItem("ht_is_owner", "true");
                localStorage.setItem("ht_is_pro", "true");
              } else if (data.active) {
                localStorage.removeItem("ht_is_owner");
                localStorage.setItem("ht_is_pro", "true");
              } else {
                localStorage.removeItem("ht_is_owner");
                localStorage.removeItem("ht_is_pro");
              }
              window.dispatchEvent(new Event("ht-usage-updated"));
            } catch {
              // Ignore offline check
            }
          }
        }
      });
    }

    const onWorkSaved = () => {
      if (auth?.currentUser) syncLocalToCloud(auth.currentUser.uid);
    };
    window.addEventListener("ht-work-saved", onWorkSaved);

    return () => {
      window.removeEventListener("ht-usage-updated", onUsage);
      window.removeEventListener("ht-work-saved", onWorkSaved);
      unsub();
    };
  }, []);

  const handleCurrencyChange = (next: CurrencyCode) => {
    setCurrency(next);
    localStorage.setItem("ht_currency", next);
    window.dispatchEvent(new Event("ht-currency-updated"));
  };

  const handleGoogleLogin = async () => {
    if (isNativeAppShell()) {
      alert("To unlock Owner or Pro inside the Android app, tap 'Go Pro' and enter your Owner Secret Code or Payment Email under Restore Access!");
      return;
    }
    if (!auth) return;
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch {
      alert("Pop-up blocked or cancelled. Open in Chrome to sign in with Google.");
    }
  };

  const handleLogout = async () => {
    if (!auth) return;
    localStorage.removeItem("ht_is_owner");
    localStorage.removeItem("ht_is_pro");
    await signOut(auth);
    window.dispatchEvent(new Event("ht-usage-updated"));
  };

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-lg font-extrabold text-white shadow-sm">
            H
          </span>
          <div>
            <div className="text-base font-bold leading-tight text-slate-900">Hustler Tools</div>
            <div className="text-[11px] font-medium text-emerald-700">{t.tagline}</div>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <select
            aria-label="Language"
            value={lang}
            onChange={(e) => setAppLang(e.target.value as LangCode)}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-500"
          >
            {(Object.keys(LANG_LABELS) as LangCode[]).map((code) => (
              <option key={code} value={code}>{LANG_LABELS[code]}</option>
            ))}
          </select>

          <select
            aria-label="Currency"
            value={currency}
            onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-500"
          >
            {Object.keys(CURRENCIES).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {isFirebaseConfigured && (
            user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800"
              >
                <Cloud className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{user.displayName?.split(" ")[0] || "Synced"}</span>
                <LogOut className="h-3 w-3 opacity-70" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:border-emerald-400"
              >
                <LogIn className="h-3.5 w-3.5 text-emerald-600" />
                <span className="hidden sm:inline">{t.syncBtn}</span>
              </button>
            )
          )}

          <Link
            href="/pricing"
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            {usage.isOwner ? (
              <><InfinityIcon className="h-3.5 w-3.5" /> Owner</>
            ) : usage.isPro ? (
              <><Crown className="h-3.5 w-3.5" /> Pro</>
            ) : (
              <><Zap className="h-3.5 w-3.5" /> {usage.remaining}/5 • {t.goPro} ({CURRENCIES[currency].proPriceFormatted})</>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}