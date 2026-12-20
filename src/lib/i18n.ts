"use client";
import { useEffect, useState } from "react";

export type LangCode = "en" | "pcm" | "fr" | "es";

export const LANG_LABELS: Record<LangCode, string> = {
  en: "EN",
  pcm: "Pidgin",
  fr: "FR",
  es: "ES",
};

export const UI_TEXT: Record<
  LangCode,
  {
    tagline: string;
    heroBadge: string;
    heroTitle: string;
    heroSub: string;
    searchPlaceholder: string;
    allTools: string;
    pinned: string;
    recent: string;
    noMatch: string;
    showAll: string;
    toolsCount: string;
    shareWa: string;
    leftToday: string;
    limitTitle: string;
    limitDesc: string;
    unlockBtn: string;
    goPro: string;
    syncBtn: string;
  }
> = {
  en: {
    tagline: "Solve everyday hustle in 1 click",
    heroBadge: "49+ Fast Everyday Tools",
    heroTitle: "Solve everyday hustle in 1 click",
    heroSub: "PDFs, fake receipt detection, AI writing, invoices, WhatsApp evidence, loans & more—built for phones & slow networks.",
    searchPlaceholder: "Search any tool (e.g. PDF, invoice, fake receipt, Pidgin, solar)...",
    allTools: "All Tools",
    pinned: "Pinned Favorites",
    recent: "Recently Used",
    noMatch: "No tool matched",
    showAll: "Show all 49 tools",
    toolsCount: "tools",
    shareWa: "Share on WhatsApp",
    leftToday: "left today",
    limitTitle: "Daily Free Limit Reached (5/5)",
    limitDesc: "Upgrade to Hustler Pro for unlimited conversions, zero ads, and cloud backup.",
    unlockBtn: "Unlock Unlimited",
    goPro: "Go Pro",
    syncBtn: "Sync",
  },
  pcm: {
    tagline: "Run your daily hustle sharp-sharp in 1 click",
    heroBadge: "49+ Sharp Everyday Tools",
    heroTitle: "Run your daily hustle sharp-sharp in 1 click",
    heroSub: "Convert PDF, catch fake alert screenshot, write caption, do invoice, WhatsApp evidence & loan—e dey work fast for phone.",
    searchPlaceholder: "Search any tool (like PDF, invoice, fake receipt, Pidgin, solar)...",
    allTools: "All Tools",
    pinned: "Your Pinned Tools",
    recent: "Tools Wey You Use Last",
    noMatch: "We no see any tool for",
    showAll: "Show all 49 tools",
    toolsCount: "tools",
    shareWa: "Share for WhatsApp",
    leftToday: "remain today",
    limitTitle: "Your 5 Free Chance Don Finish Today (5/5)",
    limitDesc: "Enter Hustler Pro make you run unlimited work without ads.",
    unlockBtn: "Enter Unlimited",
    goPro: "Go Pro",
    syncBtn: "Sync",
  },
  fr: {
    tagline: "Réglez votre travail quotidien en 1 clic",
    heroBadge: "49+ Outils Rapides",
    heroTitle: "Réglez votre travail quotidien en 1 clic",
    heroSub: "PDF, détection de faux reçus, rédaction IA, factures, preuves WhatsApp, prêts et plus—rapide sur mobile.",
    searchPlaceholder: "Rechercher un outil (PDF, facture, reçu, solaire...)...",
    allTools: "Tous les outils",
    pinned: "Favoris épinglés",
    recent: "Récemment utilisés",
    noMatch: "Aucun outil trouvé pour",
    showAll: "Voir les 49 outils",
    toolsCount: "outils",
    shareWa: "Partager sur WhatsApp",
    leftToday: "restants aujourd'hui",
    limitTitle: "Limite gratuite atteinte (5/5)",
    limitDesc: "Passez à Hustler Pro pour des conversions illimitées et zéro pub.",
    unlockBtn: "Débloquer l'illimité",
    goPro: "Pro",
    syncBtn: "Sync",
  },
  es: {
    tagline: "Resuelve tu trabajo diario en 1 clic",
    heroBadge: "49+ Herramientas Rápidas",
    heroTitle: "Resuelve tu trabajo diario en 1 clic",
    heroSub: "PDFs, detector de recibos falsos, escritura IA, facturas, chats de WhatsApp, préstamos y más—rápido en móvil.",
    searchPlaceholder: "Buscar herramienta (PDF, factura, recibo, solar...)...",
    allTools: "Todas",
    pinned: "Favoritos",
    recent: "Usados recientemente",
    noMatch: "No hay resultados para",
    showAll: "Ver las 49 herramientas",
    toolsCount: "herramientas",
    shareWa: "Compartir en WhatsApp",
    leftToday: "gratis hoy",
    limitTitle: "Límite diario alcanzado (5/5)",
    limitDesc: "Pásate a Hustler Pro para uso ilimitado y sin anuncios.",
    unlockBtn: "Desbloquear Pro",
    goPro: "Pro",
    syncBtn: "Sync",
  },
};

export const CATEGORY_TITLES: Record<LangCode, Record<string, string>> = {
  en: {},
  pcm: {
    safety: "Safety & Scam Check",
    document: "Document & PDF Work",
    image: "Picture & Photo Tools",
    "text-ai": "Writing & AI Helper",
    business: "Business & Shop Tools",
    money: "Money & Contribution",
    whatsapp: "WhatsApp Business",
    everyday: "Everyday Calculators",
    language: "Local & Global Languages",
  },
  fr: {
    safety: "Sécurité & Vérification",
    document: "Documents & PDF",
    image: "Outils Image",
    "text-ai": "Texte & IA",
    business: "Entreprise & Travail",
    money: "Finances & Épargne",
    whatsapp: "Outils WhatsApp",
    everyday: "Outils Quotidiens",
    language: "Langues & Traduction",
  },
  es: {
    safety: "Seguridad y Verificación",
    document: "Documentos y PDF",
    image: "Herramientas de Imagen",
    "text-ai": "Texto e IA",
    business: "Negocios y Trabajo",
    money: "Dinero y Ahorros",
    whatsapp: "Herramientas WhatsApp",
    everyday: "Herramientas Diarias",
    language: "Idiomas y Traducción",
  },
};

export function setAppLang(lang: LangCode) {
  if (typeof window === "undefined") return;
  localStorage.setItem("ht_lang", lang);
  window.dispatchEvent(new Event("ht-lang-updated"));
}

export function useLang() {
  const [lang, setLang] = useState<LangCode>("en");

  useEffect(() => {
    const read = () => {
      const saved = localStorage.getItem("ht_lang") as LangCode | null;
      if (saved && UI_TEXT[saved]) setLang(saved);
    };
    read();
    window.addEventListener("ht-lang-updated", read);
    return () => window.removeEventListener("ht-lang-updated", read);
  }, []);

  return { lang, t: UI_TEXT[lang], catTitles: CATEGORY_TITLES[lang] };
}