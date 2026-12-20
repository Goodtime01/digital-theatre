"use client";
import { useState } from "react";
import { consumeUsage } from "@/lib/appState";
import { Copy, Check, Download, ExternalLink, Upload, Loader2 } from "lucide-react";

export default function WhatsappTools({ slug }: { slug: string }) {
  switch (slug) {
    case "whatsapp-link-generator": return <WaLinkTool />;
    case "whatsapp-chat-to-pdf": return <WaChatToPdfTool />;
    case "whatsapp-status-downloader": return <WaStatusSaverTool />;
    default: return null;
  }
}

function WaLinkTool() {
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("Hello! I saw your product and want to order.");
  const [qrUrl, setQrUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const cleanPhone = phone.replace(/\D/g, "").replace(/^0/, "234");
  const waLink = cleanPhone ? `https://wa.me/${cleanPhone}${message.trim() ? `?text=${encodeURIComponent(message.trim())}` : ""}` : "";

  const makeQr = async () => {
    if (!waLink) return;
    consumeUsage();
    const QRCode = await import("qrcode");
    setQrUrl(await QRCode.toDataURL(waLink, { width: 320, margin: 2 }));
  };

  return (
    <div className="space-y-4">
      <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="WhatsApp number (e.g. 2348031234567 or 08031234567)" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm" />
      <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Pre-filled message..." className="w-full rounded-xl border border-slate-300 p-3.5 text-sm" />
      {waLink && (
        <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <input readOnly value={waLink} className="w-full rounded-lg border bg-white px-3 py-2 text-xs" />
          <div className="flex flex-wrap gap-2">
            <button onClick={() => { navigator.clipboard.writeText(waLink); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white">
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copied ? "Copied!" : "Copy Link"}
            </button>
            <a href={waLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800"><ExternalLink className="h-3.5 w-3.5" /> Test Link</a>
            <button onClick={makeQr} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white">Generate QR</button>
          </div>
          {qrUrl && (
            <div className="pt-2">
              <img src={qrUrl} alt="WhatsApp QR" className="h-40 w-40 rounded-xl border bg-white p-2" />
              <a href={qrUrl} download="whatsapp-qr.png" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-emerald-700"><Download className="h-3.5 w-3.5" /> Download QR</a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function WaChatToPdfTool() {
  const [chatText, setChatText] = useState("");
  const [title, setTitle] = useState("WhatsApp Chat Export");
  const [busy, setBusy] = useState(false);

  const exportPdf = async () => {
    if (!chatText.trim()) return;
    const { allowed } = consumeUsage();
    if (!allowed) return;
    setBusy(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      doc.setFillColor(5, 150, 105); doc.rect(0, 0, 595, 55, "F");
      doc.setTextColor(255, 255, 255); doc.setFontSize(14); doc.text(title, 36, 33);
      doc.setTextColor(15, 23, 42); doc.setFontSize(9.5);
      let y = 80;
      for (const raw of chatText.split(/\r?\n/).slice(0, 1500)) {
        for (const wLine of doc.splitTextToSize(raw || " ", 520)) {
          if (y > 795) { doc.addPage(); y = 45; }
          doc.text(wLine, 36, y); y += 13;
        }
      }
      doc.save(`${title.toLowerCase().replace(/\s+/g, "-")}.pdf`);
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900"><strong>Tip:</strong> WhatsApp chat → ⋮ More → Export Chat → Without Media → upload the <code>.txt</code> file below.</div>
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-white p-5 text-center">
        <Upload className="h-7 w-7 text-emerald-600" />
        <span className="mt-1.5 text-sm font-bold text-slate-800">Upload WhatsApp .txt Export</span>
        <input type="file" accept=".txt,text/plain" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { setChatText(await f.text()); setTitle(f.name.replace(/\.txt$/i, "")); } }} />
      </label>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="PDF Title" className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold" />
      <textarea rows={6} value={chatText} onChange={(e) => setChatText(e.target.value)} placeholder="Or paste exported WhatsApp messages here..." className="w-full rounded-xl border border-slate-300 p-3 text-xs" />
      <button onClick={exportPdf} disabled={!chatText.trim() || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Export Evidence PDF
      </button>
    </div>
  );
}

function WaStatusSaverTool() {
  const [mediaUrl, setMediaUrl] = useState("");
  const [isVideo, setIsVideo] = useState(false);
  const [fileName, setFileName] = useState("status-media");

  return (
    <div className="space-y-4">
      <div className="space-y-1.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <p className="font-bold">How to save a WhatsApp Status from your browser:</p>
        <p>1. View the status inside WhatsApp first.</p>
        <p>2. Tap <strong>Pick Status File</strong> → enable <strong>Show hidden files</strong> → open <code>Android/media/com.whatsapp/WhatsApp/Media/.Statuses</code>.</p>
      </div>
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center">
        <Upload className="h-8 w-8 text-emerald-600" />
        <span className="mt-2 text-sm font-bold text-slate-800">Pick Status Photo or Video</span>
        <input type="file" accept="image/*,video/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { consumeUsage(); setIsVideo(f.type.startsWith("video/")); setFileName(f.name || "status"); setMediaUrl(URL.createObjectURL(f)); } }} />
      </label>
      {mediaUrl && (
        <div className="space-y-3 rounded-2xl border border-emerald-200 bg-white p-4">
          {isVideo ? <video src={mediaUrl} controls className="max-h-80 w-full rounded-xl bg-black" /> : <img src={mediaUrl} alt="Status" className="max-h-80 rounded-xl border object-contain" />}
          <a href={mediaUrl} download={fileName} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white"><Download className="h-4 w-4" /> Save Copy to Device</a>
        </div>
      )}
    </div>
  );
}