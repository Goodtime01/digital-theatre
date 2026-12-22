"use client";
import { useMemo, useState } from "react";
import { fetchWithTimeout, triggerBlobDownload } from "@/lib/browserUtils";
import { Copy, Check, Download, Sparkles, Loader2 } from "lucide-react";

export default function TextAiTools({ slug }: { slug: string }) {
  if (slug === "word-counter") return <WordCounterTool />;
  return <SmartTextProcessorTool slug={slug} />;
}

function WordCounterTool() {
  const [text, setText] = useState("");
  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, "").length;
    const sentences = trimmed ? (trimmed.match(/[.!?]+/g)?.length || 1) : 0;
    const paragraphs = trimmed ? trimmed.split(/\n+/).filter((p) => p.trim()).length : 0;
    const readMins = Math.max(1, Math.ceil(words / 200));
    return { words, chars, charsNoSpaces, sentences, paragraphs, readMins };
  }, [text]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {[
          { label: "Words", val: stats.words },
          { label: "Characters", val: stats.chars },
          { label: "No Spaces", val: stats.charsNoSpaces },
          { label: "Sentences", val: stats.sentences },
          { label: "Paragraphs", val: stats.paragraphs },
          { label: "Read Time", val: stats.words ? `~${stats.readMins} min` : "0 min" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3 text-center">
            <div className="text-xl font-extrabold text-emerald-700">{s.val}</div>
            <div className="text-xs font-semibold text-slate-600">{s.label}</div>
          </div>
        ))}
      </div>
      <textarea rows={7} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste or type your essay, caption, email, or article here..." className="w-full rounded-xl border border-slate-300 p-3.5 text-sm outline-none focus:border-emerald-500" />
    </div>
  );
}

function offlineTextProcess(slug: string, text: string, tone: string): string {
  if (slug === "grammar-fixer") {
    let fixed = text
      .replace(/\s+/g, " ")
      .replace(/\bi\b/g, "I")
      .replace(/\bdont\b/gi, "don't")
      .replace(/\bcant\b/gi, "can't")
      .replace(/\bwont\b/gi, "won't")
      .replace(/\bim\b/gi, "I'm")
      .replace(/\bteh\b/gi, "the")
      .replace(/\brecieve\b/gi, "receive")
      .replace(/\bseperate\b/gi, "separate")
      .replace(/\s+([,.!?])/g, "$1")
      .trim();
    fixed = fixed.replace(/(^\w|[.!?]\s+\w)/g, (m) => m.toUpperCase());
    if (fixed && !/[.!?]$/.test(fixed)) fixed += ".";
    return fixed;
  }

  if (slug === "ai-summarizer") {
    const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 15);
    if (sentences.length <= 2) return "• " + text.trim();
    const stop = new Set(["the", "and", "for", "that", "this", "with", "are", "was", "from", "have", "your", "you"]);
    const freq: Record<string, number> = {};
    text.toLowerCase().replace(/[^a-z\s]/g, "").split(/\s+/).forEach((w) => {
      if (w.length > 2 && !stop.has(w)) freq[w] = (freq[w] || 0) + 1;
    });
    const scored = sentences.map((s, idx) => ({
      s, idx, score: s.toLowerCase().split(/\s+/).reduce((acc, w) => acc + (freq[w] || 0), 0),
    }));
    const top = scored.sort((a, b) => b.score - a.score).slice(0, Math.min(4, Math.ceil(sentences.length / 2)));
    return top.sort((a, b) => a.idx - b.idx).map((item) => `• ${item.s.trim()}`).join("\n");
  }

  const swaps: [RegExp, string][] = [
    [/\bvery good\b/gi, "excellent"], [/\bbuy\b/gi, "purchase"], [/\bhelp\b/gi, "assist"],
    [/\bfast\b/gi, "rapid"], [/\bcheap\b/gi, "affordable"], [/\bmake\b/gi, "create"],
    [/\bshow\b/gi, "demonstrate"], [/\bneed\b/gi, "require"], [/\bbig\b/gi, "major"], [/\bstart\b/gi, "begin"],
  ];
  let out = text.trim();
  swaps.forEach(([re, rep]) => { out = out.replace(re, rep); });
  if (slug === "text-rewriter") {
    if (tone === "Professional") return `Dear Customer,\n\n${out}\n\nThank you for your business.`;
    if (tone === "Sales & Marketing") return `🔥 Don't miss out! ${out} — Message us now to order!`;
    if (tone === "Short & Punchy") return out.split(/(?<=[.!?])\s+/).slice(0, 2).join(" ");
  }
  return out;
}

function SmartTextProcessorTool({ slug }: { slug: string }) {
  const [input, setInput] = useState("");
  const [tone, setTone] = useState("Professional");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const taskMap: Record<string, string> = {
    "ai-paraphraser": "paraphrase", "grammar-fixer": "grammar", "text-rewriter": "rewrite", "ai-summarizer": "summarize",
  };
  const labels: Record<string, string> = {
    "ai-paraphraser": "Paraphrase Text", "grammar-fixer": "Fix Grammar", "text-rewriter": "Rewrite Text", "ai-summarizer": "Summarize Notes",
  };

  const process = async () => {
    if (!input.trim() || busy) return;
    setBusy(true);
    try {
      if (navigator.onLine) {
        try {
          const res = await fetchWithTimeout(
            "/api/ai/process",
            { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task: taskMap[slug], text: input, option: tone }) },
            9000
          );
          const data = await res.json();
          if (data?.result) { setOutput(data.result); return; }
        } catch {
          // Gracefully fall back to local processor on slow/stalled network
        }
      }
      setOutput(offlineTextProcess(slug, input, tone));
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <textarea rows={6} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste or type your text here..." className="w-full rounded-xl border border-slate-300 p-3.5 text-sm outline-none focus:border-emerald-500" />
      {slug === "text-rewriter" && (
        <select value={tone} onChange={(e) => setTone(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold">
          <option value="Professional">Professional &amp; Polite</option>
          <option value="Casual & Friendly">Casual &amp; Friendly</option>
          <option value="Sales & Marketing">Sales &amp; Marketing</option>
          <option value="Short & Punchy">Short &amp; Punchy</option>
        </select>
      )}
      <button type="button" onClick={process} disabled={!input.trim() || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        {labels[slug] || "Process"}
      </button>
      {output && (
        <div className="space-y-3">
          <textarea rows={6} value={output} onChange={(e) => setOutput(e.target.value)} className="w-full rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 text-sm" />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied!" : "Copy"}
            </button>
            <button type="button" onClick={() => triggerBlobDownload(new Blob([output], { type: "text/plain" }), `${slug}-result.txt`)} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800">
              <Download className="h-4 w-4" /> Download .txt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}