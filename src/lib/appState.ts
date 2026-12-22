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

export function getUsageState(): { used: number; limit: number; isPro: boolean; remaining: number } {
  return { used: 0, limit: 999999, isPro: true, remaining: 999999 };
}

export function consumeUsage(): { allowed: boolean; remaining: number } {
  return { allowed: true, remaining: 999999 };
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