"use client";
import { useState } from "react";
import { consumeUsage } from "@/lib/appState";
import { Copy, Check, Download, Languages, Loader2 } from "lucide-react";

const PIDGIN_RULES: [RegExp, string][] = [
  [/\bwe don't want\b/gi, "we no want"], [/\bi don't want\b/gi, "I no want"],
  [/\bgood morning\b/gi, "morning o"], [/\bhow much is it\b/gi, "how much e be"],
  [/\bbuy now\b/gi, "carry your own now"], [/\bfree delivery\b/gi, "free waybill"],
  [/\bdelivery\b/gi, "waybill"], [/\bavailable\b/gi, "dey ground"],
  [/\bdon't miss out\b/gi, "no dull yourself o"], [/\bmessage us\b/gi, "enter our DM"],
  [/\border now\b/gi, "drop your order sharp-sharp"], [/\bvery good\b/gi, "correct well-well"],
  [/\bwe have\b/gi, "we get"], [/\byou can\b/gi, "you fit"],
  [/\bplease\b/gi, "abeg"], [/\bthank you\b/gi, "we appreciate you"],
];

function offlineTranslate(slug: string, text: string): string {
  if (slug === "pidgin-translator") {
    let out = text;
    PIDGIN_RULES.forEach(([re, rep]) => { out = out.replace(re, rep); });
    return out;
  }
  return "";
}

export default function LanguageTools({ slug }: { slug: string }) {
  const defaultTarget = slug === "nigerian-language-translator" ? "Yoruba" : slug === "global-language-translator" ? "French" : "Pidgin";
  const [target, setTarget] = useState(defaultTarget);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const task = slug === "pidgin-translator" ? "pidgin" : slug === "nigerian-language-translator" ? "ng_translate" : "global_translate";

  const translate = async () => {
    if (!input.trim()) return;
    const { allowed } = consumeUsage();
    if (!allowed) return;
    setBusy(true); setError(""); setOutput("");
    try {
      if (navigator.onLine) {
        const res = await fetch("/api/ai/process", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ task, text: input, option: target }),
        });
        const data = await res.json();
        if (data?.result) { setOutput(data.result); return; }
      }
      const off = offlineTranslate(slug, input);
      if (off) setOutput(off);
      else setError("Could not reach live translator right now. Check your internet connection and try again.");
    } catch {
      setError("Translation request failed. Please try again.");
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
      <textarea rows={5} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type exact word or sentence to translate..." className="w-full rounded-xl border border-slate-300 p-3.5 text-sm outline-none focus:border-emerald-500" />
      <button onClick={translate} disabled={!input.trim() || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Languages className="h-4 w-4" />} Translate to {target}
      </button>
      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      {output && (
        <div className="space-y-3">
          <textarea rows={5} value={output} onChange={(e) => setOutput(e.target.value)} className="w-full rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 text-sm" />
          <div className="flex flex-wrap gap-2">
            <button onClick={() => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied!" : "Copy"}
            </button>
            <button onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([output], { type: "text/plain" })); a.download = `translation-${target.toLowerCase()}.txt`; a.click(); }} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800">
              <Download className="h-4 w-4" /> Download .txt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}