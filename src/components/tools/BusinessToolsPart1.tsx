"use client";
import { useState } from "react";
import { consumeUsage } from "@/lib/appState";
import { Download, Copy, Check, Plus, Trash2, Sparkles } from "lucide-react";

export function BriefToPdfTool() {
  const [project, setProject] = useState("Website / Design Project");
  const [client, setClient] = useState("");
  const [brief, setBrief] = useState("");
  const [budget, setBudget] = useState("");
  const [deadline, setDeadline] = useState("");

  const downloadPdf = async () => {
    if (!brief.trim()) return;
    const { allowed } = consumeUsage();
    if (!allowed) return;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    doc.setFillColor(5, 150, 105); doc.rect(0, 0, 595, 70, "F");
    doc.setTextColor(255, 255, 255); doc.setFontSize(18); doc.text("PROJECT BRIEF", 40, 42);
    doc.setTextColor(15, 23, 42); doc.setFontSize(11);
    let y = 105;
    [`Project: ${project}`, `Client: ${client || "N/A"}`, `Budget: ${budget || "TBD"}`, `Deadline: ${deadline || "TBD"}`].forEach((line) => {
      doc.text(line, 40, y); y += 20;
    });
    y += 10; doc.setFontSize(13); doc.text("Scope & Requirements:", 40, y); y += 20; doc.setFontSize(10.5);
    doc.splitTextToSize(brief, 515).forEach((l: string) => { if (y > 780) { doc.addPage(); y = 45; } doc.text(l, 40, y); y += 16; });
    doc.save("project-brief.pdf");
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input value={project} onChange={(e) => setProject(e.target.value)} placeholder="Project Title" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold" />
        <input value={client} onChange={(e) => setClient(e.target.value)} placeholder="Client Name" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
        <input value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="Agreed Price / Budget" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
        <input value={deadline} onChange={(e) => setDeadline(e.target.value)} placeholder="Delivery Date" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
      </div>
      <textarea rows={6} value={brief} onChange={(e) => setBrief(e.target.value)} placeholder="Paste client WhatsApp chat or requirements here..." className="w-full rounded-xl border border-slate-300 p-3.5 text-sm" />
      <button onClick={downloadPdf} disabled={!brief.trim()} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50"><Download className="h-4 w-4" /> Download Brief PDF</button>
    </div>
  );
}

export function InvoiceGeneratorTool() {
  const [bizName, setBizName] = useState("My Hustle Business");
  const [clientName, setClientName] = useState("");
  const [invNo, setInvNo] = useState("INV-001");
  const [currency, setCurrency] = useState("NGN");
  const [taxPct, setTaxPct] = useState(0);
  const [items, setItems] = useState([{ desc: "Service / Product", qty: 1, price: 25000 }]);

  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  const total = subtotal + (subtotal * taxPct) / 100;

  const downloadInvoice = async () => {
    const { allowed } = consumeUsage();
    if (!allowed) return;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    doc.setFillColor(5, 150, 105); doc.rect(0, 0, 595, 80, "F");
    doc.setTextColor(255, 255, 255); doc.setFontSize(20); doc.text(bizName, 40, 40);
    doc.setFontSize(11); doc.text(`INVOICE #${invNo}`, 450, 40);
    doc.setTextColor(15, 23, 42); doc.text(`Bill To: ${clientName || "Valued Customer"}`, 40, 115);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 430, 115);
    let y = 160; doc.setFontSize(10.5);
    doc.text("Item", 40, y); doc.text("Qty", 320, y); doc.text("Price", 390, y); doc.text("Total", 480, y);
    y += 10; doc.line(40, y, 555, y); y += 20;
    items.forEach((it) => {
      doc.text(it.desc.slice(0, 42), 40, y); doc.text(String(it.qty), 320, y);
      doc.text(`${currency} ${it.price.toLocaleString()}`, 390, y); doc.text(`${currency} ${(it.qty * it.price).toLocaleString()}`, 480, y);
      y += 22;
    });
    y += 15; doc.line(350, y, 555, y); y += 24; doc.setFontSize(13);
    doc.text(`TOTAL DUE: ${currency} ${total.toLocaleString()}`, 350, y);
    doc.save(`invoice-${invNo}.pdf`);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
        <input value={bizName} onChange={(e) => setBizName(e.target.value)} placeholder="Your Business Name" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold sm:col-span-2" />
        <input value={invNo} onChange={(e) => setInvNo(e.target.value)} placeholder="Invoice #" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
        <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-bold"><option>NGN</option><option>USD</option><option>GBP</option><option>EUR</option></select>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Customer Name" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
        <input type="number" value={taxPct} onChange={(e) => setTaxPct(Number(e.target.value))} placeholder="Tax % (optional)" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
      </div>
      <div className="space-y-2">
        {items.map((it, idx) => (
          <div key={idx} className="grid grid-cols-12 items-center gap-2">
            <input value={it.desc} onChange={(e) => { const c = [...items]; c[idx].desc = e.target.value; setItems(c); }} className="col-span-5 rounded-lg border px-2.5 py-2 text-xs" />
            <input type="number" value={it.qty} onChange={(e) => { const c = [...items]; c[idx].qty = Number(e.target.value); setItems(c); }} className="col-span-2 rounded-lg border px-2 py-2 text-xs" />
            <input type="number" value={it.price} onChange={(e) => { const c = [...items]; c[idx].price = Number(e.target.value); setItems(c); }} className="col-span-4 rounded-lg border px-2 py-2 text-xs" />
            <button onClick={() => setItems(items.filter((_, i) => i !== idx))} className="col-span-1 text-red-500"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        <button onClick={() => setItems([...items, { desc: "Item", qty: 1, price: 0 }])} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700"><Plus className="h-4 w-4" /> Add Line Item</button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
        <div className="text-lg font-extrabold text-slate-900">Total: {currency} {total.toLocaleString()}</div>
        <button onClick={downloadInvoice} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white"><Download className="h-4 w-4" /> Download Invoice PDF</button>
      </div>
    </div>
  );
}

export function ReceiptGeneratorTool() {
  const [biz, setBiz] = useState("My Business");
  const [customer, setCustomer] = useState("");
  const [amount, setAmount] = useState("15000");
  const [currency, setCurrency] = useState("NGN");
  const [method, setMethod] = useState("Bank Transfer");
  const [purpose, setPurpose] = useState("Payment for goods/services");

  const downloadReceipt = async () => {
    const { allowed } = consumeUsage();
    if (!allowed) return;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a5" });
    doc.setFillColor(5, 150, 105); doc.rect(0, 0, 420, 65, "F");
    doc.setTextColor(255, 255, 255); doc.setFontSize(16); doc.text("PAYMENT RECEIPT", 28, 38);
    doc.setFontSize(10); doc.text("PAID ✓", 340, 38);
    doc.setTextColor(15, 23, 42); doc.setFontSize(11);
    let y = 100;
    [
      `Business: ${biz}`, `Received From: ${customer || "Customer"}`,
      `Amount Paid: ${currency} ${Number(amount || 0).toLocaleString()}`,
      `Payment Method: ${method}`, `For: ${purpose}`, `Date: ${new Date().toLocaleString()}`,
      `Receipt Ref: HT-${Date.now().toString().slice(-6)}`,
    ].forEach((line) => { doc.text(line, 28, y); y += 26; });
    doc.save("payment-receipt.pdf");
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input value={biz} onChange={(e) => setBiz(e.target.value)} placeholder="Your Business Name" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold" />
        <input value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Customer Name" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
        <div className="flex gap-2">
          <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold"><option>NGN</option><option>USD</option><option>GBP</option><option>EUR</option></select>
          <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount Paid" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
        </div>
        <select value={method} onChange={(e) => setMethod(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"><option>Bank Transfer</option><option>Cash</option><option>POS Card</option><option>Online Payment</option></select>
      </div>
      <input value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="Item / Service Description" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
      <button onClick={downloadReceipt} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white"><Download className="h-4 w-4" /> Download Receipt PDF</button>
    </div>
  );
}

export function BusinessNameGenTool() {
  const [keyword, setKeyword] = useState("");
  const [names, setNames] = useState<string[]>([]);
  const [copied, setCopied] = useState("");

  const generate = () => {
    const clean = keyword.trim().replace(/\s+/g, "") || "Hustle";
    const cap = clean.charAt(0).toUpperCase() + clean.slice(1);
    const prefixes = ["Swift", "Prime", "Royal", "Naija", "Apex", "Nova", "Trust", "Vibe", "Urban", "NextGen"];
    const suffixes = ["Hub", "Mart", "Express", "Pro", "Studio", "Co", "Direct", "Place", "Craft", "Global"];
    setNames([...prefixes.map((p) => `${p}${cap}`), ...suffixes.map((s) => `${cap}${s}`), `${cap} & Co`, `The ${cap} Spot`]);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Enter keyword (e.g. Hair, Gadgets, Food)..." className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm" />
        <button onClick={generate} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white"><Sparkles className="h-4 w-4" /> Generate</button>
      </div>
      {names.length > 0 && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {names.map((n) => (
            <button key={n} onClick={() => { navigator.clipboard.writeText(n); setCopied(n); setTimeout(() => setCopied(""), 1500); }} className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-2.5 text-left text-xs font-bold text-slate-800">
              <span>{n}</span>
              {copied === n ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5 text-slate-400" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function LogoMakerTool() {
  const [brand, setBrand] = useState("Hustler");
  const [tagline, setTagline] = useState("FAST & TRUSTED");
  const [bgColor, setBgColor] = useState("#059669");
  const [shape, setShape] = useState<"circle" | "rounded" | "hex">("rounded");

  const initials = brand.trim().slice(0, 2).toUpperCase() || "HT";
  const svgCode = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" fill="#ffffff"/>${shape === "circle" ? `<circle cx="256" cy="190" r="110" fill="${bgColor}"/>` : shape === "hex" ? `<polygon points="256,75 356,132 356,248 256,305 156,248 156,132" fill="${bgColor}"/>` : `<rect x="146" y="80" width="220" height="220" rx="48" fill="${bgColor}"/>`}<text x="256" y="215" font-family="Arial, sans-serif" font-size="96" font-weight="bold" fill="#ffffff" text-anchor="middle">${initials}</text><text x="256" y="375" font-family="Arial, sans-serif" font-size="48" font-weight="bold" fill="#0f172a" text-anchor="middle">${brand}</text><text x="256" y="420" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="${bgColor}" text-anchor="middle" letter-spacing="4">${tagline}</text></svg>`;

  const downloadPng = () => {
    consumeUsage();
    const img = new Image();
    const blob = new Blob([svgCode], { type: "image/svg+xml" });
    img.src = URL.createObjectURL(blob);
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = 512; c.height = 512;
      c.getContext("2d")!.drawImage(img, 0, 0);
      const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = `${brand.toLowerCase().replace(/\s+/g, "-")}-logo.png`; a.click();
    };
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Brand Name" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold" />
        <input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Short Tagline" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
        <select value={shape} onChange={(e) => setShape(e.target.value as "circle" | "rounded" | "hex")} className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"><option value="rounded">Rounded Square</option><option value="circle">Circle Badge</option><option value="hex">Hexagon Emblem</option></select>
        <div className="flex items-center gap-3 rounded-xl border border-slate-300 px-3.5 py-2"><span className="text-xs font-bold text-slate-700">Brand Color:</span><input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-7 w-12 cursor-pointer" /></div>
      </div>
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <div className="h-48 w-48 overflow-hidden rounded-2xl border bg-white shadow-sm" dangerouslySetInnerHTML={{ __html: svgCode }} />
        <div className="flex flex-wrap gap-2">
          <button onClick={downloadPng} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white"><Download className="h-4 w-4" /> Download PNG</button>
          <button onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([svgCode], { type: "image/svg+xml" })); a.download = "logo.svg"; a.click(); }} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800">Download SVG</button>
        </div>
      </div>
    </div>
  );
}