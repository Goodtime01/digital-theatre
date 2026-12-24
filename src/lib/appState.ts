"use client";

export type CurrencyCode = "USD" | "NGN" | "GBP" | "EUR";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  proPriceFormatted: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: "USD", symbol: "$", proPriceFormatted: "$3/mo" },
  NGN: { code: "NGN", symbol: "₦", proPriceFormatted: "₦4,500/mo" },
  GBP: { code: "GBP", symbol: "£", proPriceFormatted: "£2.40/mo" },
  EUR: { code: "EUR", symbol: "€", proPriceFormatted: "€2.80/mo" },
};

export function detectDefaultCurrency(): CurrencyCode {
  if (typeof window === "undefined") return "NGN";
  const saved = localStorage.getItem("ht_currency") as CurrencyCode | null;
  if (saved && CURRENCIES[saved]) return saved;

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  const lang = navigator.language || "";
  if (tz.includes("Lagos") || lang.includes("NG")) return "NGN";
  if (tz.includes("London") || lang.includes("GB")) return "GBP";
  if (tz.includes("Europe/")) return "EUR";
  return "USD";
}

const DAILY_FREE_LIMIT = 5;
let lastConsumeMs = 0;

export function getUsageState(): {
  used: number;
  limit: number;
  isPro: boolean;
  isOwner: boolean;
  remaining: number;
} {
  if (typeof window === "undefined") {
    return { used: 0, limit: DAILY_FREE_LIMIT, isPro: false, isOwner: false, remaining: DAILY_FREE_LIMIT };
  }
  const isOwner = localStorage.getItem("ht_is_owner") === "true";
  const isPro = isOwner || localStorage.getItem("ht_is_pro") === "true";
  const today = new Date().toISOString().slice(0, 10);
  const raw = localStorage.getItem("ht_daily_usage");
  let used = 0;

  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed.date === today) used = Number(parsed.count) || 0;
    } catch {
      used = 0;
    }
  }

  return {
    used,
    limit: DAILY_FREE_LIMIT,
    isPro,
    isOwner,
    remaining: isPro ? 999999 : Math.max(0, DAILY_FREE_LIMIT - used),
  };
}

export function consumeUsage(): { allowed: boolean; remaining: number } {
  const state = getUsageState();
  if (state.isPro) return { allowed: true, remaining: 999999 };
  if (state.used >= state.limit) return { allowed: false, remaining: 0 };

  const now = Date.now();
  if (now - lastConsumeMs < 4000) {
    return { allowed: true, remaining: state.remaining };
  }
  lastConsumeMs = now;

  const today = new Date().toISOString().slice(0, 10);
  const nextCount = state.used + 1;
  localStorage.setItem("ht_daily_usage", JSON.stringify({ date: today, count: nextCount }));
  window.dispatchEvent(new Event("ht-usage-updated"));
  return { allowed: true, remaining: Math.max(0, state.limit - nextCount) };
}

export function saveOfflineWork(key: string, data: unknown) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`ht_work_${key}`, JSON.stringify({ savedAt: Date.now(), data }));
    window.dispatchEvent(new Event("ht-work-saved"));
  } catch (e) {
    console.warn("Storage full", e);
  }
}

export function loadOfflineWork<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`ht_work_${key}`);
    return raw ? (JSON.parse(raw).data as T) : null;
  } catch {
    return null;
  }
}