"use client";
import { HelpCircle } from "lucide-react";

const CATEGORY_TIPS: Record<string, { steps: string[]; faqQ: string; faqA: string }> = {
  safety: {
    steps: [
      "Paste the suspicious link, phone number, bank details, or upload the screenshot above.",
      "Tap the green action button to run verification or forensic analysis.",
      "Review the report carefully—and always confirm transfers directly in your banking app.",
    ],
    faqQ: "Does Hustler Tools store my screenshots or checked links?",
    faqA: "No. Receipt analysis, phone checks, and OCR run inside your device browser. Secret Notes are encrypted in your browser and deleted immediately after 1 view.",
  },
  document: {
    steps: [
      "Tap the upload box to pick your PDF, Word (.docx), or image file from your device.",
      "Choose your options (such as page range or ID front/back) and tap Convert.",
      "Download your finished PDF or Word document in 1 click.",
    ],
    faqQ: "Are my private documents uploaded to a server?",
    faqA: "No! Document conversions run locally in your browser so your IDs, certificates, and contracts stay private.",
  },
  image: {
    steps: [
      "Upload any JPG, PNG, or WEBP photo from your camera or gallery.",
      "Pick your compression target, dimensions, background strength, or new format.",
      "Preview the output and download your optimized photo.",
    ],
    faqQ: "Will compressing or resizing ruin photo clarity?",
    faqA: "Our smart canvas engine preserves sharp text and edges while shrinking large photos for fast uploads.",
  },
  "text-ai": {
    steps: [
      "Paste or type your draft notes, essay, or caption into the text box.",
      "Select your preferred tone (if rewriting) and tap Process.",
      "Copy the polished result or download it as a .txt file.",
    ],
    faqQ: "Does it still work if my internet is slow?",
    faqA: "Yes! When online it uses fast AI models, and on slow/zero network it switches automatically to a built-in grammar, paraphrase, and summary engine.",
  },
  business: {
    steps: [
      "Fill in your business name, customer details, items, or numbers in the form.",
      "Preview your profit, logo, or summary live on screen.",
      "Download as a clean PDF/PNG or save locally on your device.",
    ],
    faqQ: "Will my Daily Sales records disappear when I close the browser?",
    faqA: "No. Your entries save locally on your device—and tapping Sync with Google backs them up to the cloud.",
  },
  money: {
    steps: [
      "Enter your loan amount, group members, or currency amount.",
      "View live breakdowns, repayment totals, or converted amounts instantly.",
      "Save contribution updates locally or refresh live exchange rates anytime.",
    ],
    faqQ: "Can I use the Currency Converter with slow network?",
    faqA: "Yes. Once loaded, exchange rates are cached on your device so conversions still work on poor network.",
  },
  whatsapp: {
    steps: [
      "Enter your WhatsApp phone number with country code or upload your exported .txt chat.",
      "Generate your custom wa.me link, QR code, or PDF evidence file.",
      "Copy, test, or share directly into WhatsApp in 1 tap.",
    ],
    faqQ: "Does Chat to PDF work for both Android and iPhone exports?",
    faqA: "Yes! Export any chat using 'Without Media' inside WhatsApp and upload the .txt file.",
  },
  everyday: {
    steps: [
      "Enter your trip distance, appliances, date of birth, or QR text.",
      "Results update live on your screen with zero waiting.",
      "Download your QR code or copy your secure password in 1 tap.",
    ],
    faqQ: "Are generated passwords sent over the internet?",
    faqA: "Never. Passwords are created locally using your browser's cryptographic random generator.",
  },
  language: {
    steps: [
      "Choose your target language and type or paste your English text or advert.",
      "Tap Translate to generate natural business or social media phrasing.",
      "Copy the translation or share directly to WhatsApp.",
    ],
    faqQ: "Is this good for product adverts and customer replies?",
    faqA: "Yes! The Pidgin and local language translators are tuned for catchy captions and business chats.",
  },
};

export default function ToolGuide({ title, categoryId }: { title: string; categoryId: string }) {
  const tip = CATEGORY_TIPS[categoryId] || CATEGORY_TIPS.everyday;
  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
        <HelpCircle className="h-4 w-4 text-emerald-600" />
        How to Use {title}
      </div>
      <ol className="list-decimal space-y-1.5 pl-5 text-xs text-slate-600 sm:text-sm">
        {tip.steps.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
      <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
        <p className="font-bold text-slate-800">FAQ: {tip.faqQ}</p>
        <p className="mt-1">{tip.faqA}</p>
      </div>
    </section>
  );
}