"use client";
import { useState } from "react";
import { fetchWithTimeout, triggerBlobDownload } from "@/lib/browserUtils";
import { Copy, Check, Download, Languages, Loader2, Share2 } from "lucide-react";

const PIDGIN_RULES: [RegExp, string][] = [
  [/\bgood morning\b/gi, "how far / morning o"], [/\bhow much is it\b/gi, "how much e be"],
  [/\bbuy now\b/gi, "carry your own now"], [/\bfree delivery\b/gi, "free waybill / delivery dey free"],
  [/\bdelivery\b/gi, "waybill"], [/\bavailable\b/gi, "dey ground"], [/\blimited stock\b/gi, "e no remain plenty again o"],
  [/\bdon't miss out\b/gi, "no dull yourself o"], [/\bmessage us\b/gi, "enter our DM"],
  [/\border now\b/gi, "drop your order sharp-sharp"], [/\bvery good\b/gi, "correct well-well"],
  [/\boriginal\b/gi, "ogbonge original"], [/\baffordable\b/gi, "price wey no go tear pocket"],
  [/\bwe have\b/gi, "we get"], [/\byou can\b/gi, "you fit"], [/\bplease\b/gi, "abeg"],
  [/\bthank you\b/gi, "we appreciate you well-well"], [/\bmoney\b/gi, "kudi / bar"], [/\bfriend\b/gi, "my guy"],
];

const LOCAL_PHRASEBOOK: Record<string, Record<string, string>> = {
  Yoruba: {
    "good morning": "E kaaro", "thank you": "E se gan", "how much": "Eelo ni", "please": "E jowo",
    "available": "O wa ni ile", "welcome": "E kaabo", "send account number": "E fi nomba akaunti ranse", "payment received": "A ti gba owo yin",
  },
  Hausa: {
    "good morning": "Ina kwana", "thank you": "Na gode sosai", "how much": "Nawa ne", "please": "Don Allah",
    "available": "Yana nan", "welcome": "Barka da zuwa", "send account number": "Aiko da lambar asusu", "payment received": "Mun karbi kudi",
  },
  Igbo: {
    "good morning": "Ututu oma", "thank you": "Daalu nke ukwuu", "how much": "Ego ole", "please": "Biko",
    "available": "O di n'aka", "welcome": "Nnoo", "send account number": "Zitere m akara akauntu gi", "payment received": "Anyi anatala ego gi",
  },
};

const GLOBAL_BASIC: Record<string, Record<string, string>> = {
  Spanish: {
    "hello": "Hola", "good morning": "Buenos días", "thank you": "Muchas gracias", "please": "Por favor",
    "how much": "¿Cuánto cuesta?", "yes": "Sí", "no": "No", "afraid": "Asustado / Con miedo",
    "welcome": "Bienvenido", "available": "Disponible", "order now": "Pide ahora", "friend": "Amigo",
  },
  French: {
    "hello": "Bonjour", "good morning": "Bonjour", "thank you": "Merci beaucoup", "please": "S'il vous plaît",
    "how much": "Combien ça coûte ?", "yes": "Oui", "no": "Non", "afraid": "Effrayé / Peur",
    "welcome": "Bienvenue", "available": "Disponible", "order now": "Commandez maintenant", "friend": "Ami",
  },
  Portuguese: {
    "hello": "Olá", "good morning": "Bom dia", "thank you": "Muito obrigado", "please": "Por favor",
    "how much": "Quanto custa?", "yes": "Sim", "no": "Não", "afraid": "Com medo",
    "welcome": "Bem-vindo", "available": "Disponível", "order now": "Peça agora", "friend": "Amigo",
  },
};

function offlineTranslate(slug: string, text: string, target: string): string {
  const lower = text.trim().toLowerCase();
  if (slug === "pidgin-translator") {
    let out = text;
    PIDGIN_RULES.forEach(([re, rep]) => { out = out.replace(re, rep); });
    return out;
  }
  if (slug === "nigerian-language-translator") {
    const dict = LOCAL_PHRASEBOOK[target] || LOCAL_PHRASEBOOK.Yoruba;
    for (const [k, v] of Object.entries(dict)) {
      if (lower.includes(k)) return `${v} (${target})`;
    }
    return `Quick ${target} Business Phrases:\n` + Object.entries(dict).map(([k, v]) => `• ${k} → ${v}`).join("\n");
  }
  const gDict = GLOBAL_BASIC[target] || GLOBAL_BASIC.Spanish;
  if (gDict[lower]) return gDict[lower];
  for (const [k, v] of Object.entries(gDict)) {
    if (lower.includes(k)) return `${v} (${target})`;
  }
  return "Live translation server unreachable right now. Check GROQ_API_KEY in Vercel or retry in a moment.";
}

export default function LanguageTools({ slug }: { slug: string }) {
  const defaultTarget = slug === "nigerian-language-translator" ? "Yoruba" : slug === "global-language-translator" ? "French" : "Pidgin";
  const [target, setTarget] = useState(defaultTarget);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const task = slug === "pidgin-translator" ? "pidgin" : slug === "nigerian-language-translator" ? "ng_translate" : "global_translate";

  const translate = async () => {
    if (!input.trim() || busy) return;
    setBusy(true);
    try {
      if (navigator.onLine) {
        try {
          const res = await fetchWithTimeout(
            "/api/ai/process",
            { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task, text: input, option: target }) },
            15000
          );
          const data = await res.json();
          if (data?.result) { setOutput(data.result); return; }
        } catch {
          // Fall back cleanly
        }
      }
      setOutput(offlineTranslate(slug, input, target));
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      {slug !== "pidgin-translator" && (
        <select value={target} onChange={(e) => setTarget(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold">
          {slug === "nigerian-language-translator" ? (
            <><option value="Yoruba">Yoruba</option><option value="Hausa">Hausa</option><option value="Igbo">Igbo</option></>
          ) : (
            <><option value="French">French</option><option value="Spanish">Spanish</option><option value="Portuguese">Portuguese</option></>
          )}
        </select>
      )}
      <textarea rows={5} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your English advert, caption, or message..." className="w-full rounded-xl border border-slate-300 p-3.5 text-sm outline-none focus:border-emerald-500" />
      <button type="button" onClick={translate} disabled={!input.trim() || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Languages className="h-4 w-4" />} Translate to {target}
      </button>
      {output && (
        <div className="space-y-3">
          <textarea rows={5} value={output} onChange={(e) => setOutput(e.target.value)} className="w-full rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 text-sm" />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied!" : "Copy"}
            </button>
            <a href={`https://wa.me/?text=${encodeURIComponent(output)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white">
              <Share2 className="h-4 w-4" /> WhatsApp
            </a>
            <button type="button" onClick={() => triggerBlobDownload(new Blob([output], { type: "text/plain" }), `translation-${target.toLowerCase()}.txt`)} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800">
              <Download className="h-4 w-4" /> .txt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}