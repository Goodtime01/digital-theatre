"use client";
import { useCallback, useEffect, useState } from "react";
import { Check, Crown, ExternalLink, Loader2, ShieldCheck } from "lucide-react";
import { CURRENCIES, CurrencyCode, detectDefaultCurrency } from "@/lib/appState";
import { fetchWithTimeout, isNativeAppShell } from "@/lib/browserUtils";

export default function PricingPage() {
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");
  const [email, setEmail] = useState("");
  const [restoreEmail, setRestoreEmail] = useState("");
  const [pendingRef, setPendingRef] = useState("");
  const [checkoutUrl, setCheckoutUrl] = useState("");
  const [isPro, setIsPro] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const verifyReference = useCallback(async (ref: string, silent = false) => {
    if (!ref) return;
    if (!silent) setBusy(true);
    try {
      const res = await fetchWithTimeout(`/api/billing/paystack?reference=${encodeURIComponent(ref)}`, {}, 12000);
      const d = await res.json();
      if (d.active) {
        localStorage.removeItem("ht_pending_ref");
        localStorage.setItem("ht_is_pro", "true");
        setPendingRef("");
        setCheckoutUrl("");
        setIsPro(true);
        window.dispatchEvent(new Event("ht-usage-updated"));
        setMessage("Payment verified! Hustler Pro is now active on this device.");
      } else if (!silent) {
        setMessage("Payment not completed yet. Finish paying on Paystack, then tap Verify.");
      }
    } catch {
      if (!silent) setMessage("Could not verify payment right now. Check internet and tap Verify.");
    } finally {
      if (!silent) setBusy(false);
    }
  }, []);

  useEffect(() => {
    setCurrency(detectDefaultCurrency());
    setIsPro(localStorage.getItem("ht_is_pro") === "true" || localStorage.getItem("ht_is_owner") === "true");
    const savedRef = localStorage.getItem("ht_pending_ref") || "";
    if (savedRef) setPendingRef(savedRef);

    const onCur = () => setCurrency(detectDefaultCurrency());
    window.addEventListener("ht-currency-updated", onCur);

    const urlRef = new URLSearchParams(window.location.search).get("reference");
    if (urlRef) verifyReference(urlRef);

    const onReturnToApp = () => {
      const ref = localStorage.getItem("ht_pending_ref");
      if (ref && document.visibilityState === "visible") verifyReference(ref, true);
    };
    const onFocus = () => {
      const ref = localStorage.getItem("ht_pending_ref");
      if (ref) verifyReference(ref, true);
    };

    document.addEventListener("visibilitychange", onReturnToApp);
    window.addEventListener("focus", onFocus);
    return () => {
      window.removeEventListener("ht-currency-updated", onCur);
      document.removeEventListener("visibilitychange", onReturnToApp);
      window.removeEventListener("focus", onFocus);
    };
  }, [verifyReference]);

  const startPaystack = async () => {
    if (busy) return;
    if (!email.trim().includes("@")) {
      setMessage("Please enter a valid email address first.");
      return;
    }
    setBusy(true);
    setMessage("Connecting to Paystack...");
    setCheckoutUrl("");
    try {
      const callbackUrl = isNativeAppShell()
        ? "https://digital-theatre.name.ng/pricing"
        : `${window.location.origin}/pricing`;

      const res = await fetchWithTimeout(
        "/api/billing/paystack",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), callbackUrl }),
        },
        15000
      );
      const data = await res.json();

      if (data.owner) {
        localStorage.setItem("ht_is_owner", "true");
        localStorage.setItem("ht_is_pro", "true");
        setIsPro(true);
        window.dispatchEvent(new Event("ht-usage-updated"));
        setMessage("Welcome Boss! Owner ∞ Unlimited activated.");
        return;
      }

      if (data.url) {
        if (data.reference) {
          localStorage.setItem("ht_pending_ref", data.reference);
          setPendingRef(data.reference);
        }
        setCheckoutUrl(data.url);
        setMessage("Opening Paystack checkout...");
        window.location.assign(data.url);
      } else {
        setMessage(data.error || "Could not start Paystack checkout.");
      }
    } catch {
      setMessage("Could not reach Paystack server. Make sure Vercel finished deploying and internet is on.");
    } finally {
      setBusy(false);
    }
  };

  const restorePro = async () => {
    if (busy) return;
    if (!restoreEmail.trim()) return setMessage("Enter your payment email.");
    setBusy(true); setMessage("Checking access...");
    try {
      const res = await fetchWithTimeout(
        `/api/billing/paystack?email=${encodeURIComponent(restoreEmail.trim())}`,
        {},
        15000
      );
      const data = await res.json();
      if (data.active) {
        if (data.owner) localStorage.setItem("ht_is_owner", "true");
        localStorage.setItem("ht_is_pro", "true");
        setIsPro(true);
        window.dispatchEvent(new Event("ht-usage-updated"));
        setMessage(data.owner ? "Owner ∞ Unlimited unlocked!" : "Pro subscription restored on this device!");
      } else {
        setMessage("No active Pro payment found for that email.");
      }
    } catch {
      setMessage("Network error checking access. Check connection and retry.");
    } finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold text-slate-900">Simple, Honest Pricing</h1>
        <p className="mt-2 text-sm text-slate-600">Start free every day, or go Pro for unlimited speed and zero ads.</p>
      </div>

      {pendingRef && !isPro && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-bold text-amber-900">
          <span>Finished paying on Paystack?</span>
          <button
            type="button"
            onClick={() => verifyReference(pendingRef)}
            disabled={busy}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-white"
          >
            Verify Payment Now
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-4 rounded-2xl border-2 border-emerald-600 bg-white p-6 shadow-md sm:order-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
            <Crown className="h-3.5 w-3.5" /> HUSTLER PRO
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{CURRENCIES[currency].proPriceFormatted}</div>
          <ul className="space-y-2.5 text-sm text-slate-700">
            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> <strong>Unlimited</strong> daily conversions</li>
            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> <strong>Zero Ads</strong> everywhere</li>
            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Save work locally &amp; priority AI</li>
          </ul>

          {isPro ? (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-800">
              <ShieldCheck className="h-5 w-5" /> Unlimited Active on This Device!
            </div>
          ) : (
            <div className="space-y-2.5 pt-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email to upgrade..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={startPaystack}
                disabled={busy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                Upgrade Now (Card / Transfer / OPay)
              </button>

              {checkoutUrl && (
                <a
                  href={checkoutUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800"
                >
                  <ExternalLink className="h-4 w-4" /> Tap Here to Open Paystack Page
                </a>
              )}
            </div>
          )}

          {message && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-900">
              {message}
            </div>
          )}
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 sm:order-1">
          <div className="text-sm font-bold text-slate-500">FREE PLAN</div>
          <div className="text-3xl font-extrabold text-slate-900">
            {CURRENCIES[currency].symbol}0 <span className="text-sm font-normal text-slate-500">/ forever</span>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-700">
            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> 5 tool conversions per day</li>
            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> All 49+ tools included</li>
            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Native mobile app &amp; web access</li>
            <li className="flex items-center gap-2 text-slate-400">• Ad-supported</li>
          </ul>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="text-xs font-bold text-slate-700">Already paid on another phone? Restore with your email:</div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="email"
            value={restoreEmail}
            onChange={(e) => setRestoreEmail(e.target.value)}
            placeholder="Enter the email you used on Paystack"
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
          <button type="button" onClick={restorePro} disabled={busy} className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white">
            Restore Access
          </button>
        </div>
      </div>
    </div>
  );
}