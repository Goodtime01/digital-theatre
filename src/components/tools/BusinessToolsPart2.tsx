"use client";
import { useEffect, useState } from "react";
import { loadOfflineWork, saveOfflineWork } from "@/lib/appState";
import { fetchWithTimeout } from "@/lib/browserUtils";
import { Download, Copy, Check, Plus, Trash2, Sparkles, Loader2 } from "lucide-react";

export function CvMakerTool() {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [contact, setContact] = useState("");
  const [summary, setSummary] = useState("");
  const [experience, setExperience] = useState("");
  const [education, setEducation] = useState("");
  const [skills, setSkills] = useState("");
  const [busy, setBusy] = useState(false);

  const downloadCv = async () => {
    if (!name.trim() || busy) return;
    setBusy(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      doc.setFillColor(5, 150, 105); doc.rect(0, 0, 595, 85, "F");
      doc.setTextColor(255, 255, 255); doc.setFontSize(22); doc.text(name, 40, 42);
      doc.setFontSize(11); doc.text(`${role}  |  ${contact}`, 40, 65);
      doc.setTextColor(15, 23, 42);
      let y = 120;
      const addSection = (title: string, body: string) => {
        if (!body.trim()) return;
        if (y > 740) { doc.addPage(); y = 45; }
        doc.setFontSize(13); doc.setTextColor(5, 150, 105); doc.text(title, 40, y); y += 18;
        doc.setFontSize(10.5); doc.setTextColor(15, 23, 42);
        doc.splitTextToSize(body, 515).forEach((l: string) => { if (y > 785) { doc.addPage(); y = 45; } doc.text(l, 40, y); y += 15; });
        y += 14;
      };
      addSection("PROFESSIONAL SUMMARY", summary);
      addSection("WORK EXPERIENCE", experience);
      addSection("EDUCATION", education);
      addSection("KEY SKILLS", skills);
      doc.save(`${name.toLowerCase().replace(/\s+/g, "-")}-cv.pdf`);
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold" />
        <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Job Title" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
      </div>
      <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Phone • Email • City" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
      <textarea rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Professional Summary..." className="w-full rounded-xl border border-slate-300 p-3 text-sm" />
      <textarea rows={4} value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="Work Experience..." className="w-full rounded-xl border border-slate-300 p-3 text-sm" />
      <textarea rows={2} value={education} onChange={(e) => setEducation(e.target.value)} placeholder="Education..." className="w-full rounded-xl border border-slate-300 p-3 text-sm" />
      <input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Skills (e.g. Sales, Excel, Canva)" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
      <button type="button" onClick={downloadCv} disabled={!name.trim() || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Download CV as PDF
      </button>
    </div>
  );
}

export function CoverLetterTool() {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [skills, setSkills] = useState("");
  const [letter, setLetter] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    if (!role.trim() || busy) return;
    setBusy(true);
    const details = `Applicant: ${name || "Applicant"}, Role: ${role}, Company: ${company || "Hiring Team"}, Skills: ${skills || "communication and reliability"}`;
    try {
      if (navigator.onLine) {
        try {
          const res = await fetchWithTimeout("/api/ai/process", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task: "cover_letter", text: details }) }, 9000);
          const data = await res.json();
          if (data?.result) { setLetter(data.result); return; }
        } catch { /* fall back gracefully */ }
      }
      setLetter(`Dear Hiring Manager at ${company || "your organization"},\n\nI am writing to express my interest in the ${role} position. With strengths in ${skills || "customer focus and fast execution"}, I can add immediate value to your team.\n\nSincerely,\n${name || "Your Name"}`);
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
        <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Job Role Applying For" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
        <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company Name" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
        <input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Your Top 3 Skills" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
      </div>
      <button type="button" onClick={generate} disabled={!role.trim() || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Generate Cover Letter
      </button>
      {letter && (
        <div className="space-y-2">
          <textarea rows={7} value={letter} onChange={(e) => setLetter(e.target.value)} className="w-full rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 text-sm" />
          <button type="button" onClick={() => { navigator.clipboard.writeText(letter); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied!" : "Copy Cover Letter"}
          </button>
        </div>
      )}
    </div>
  );
}

interface SaleRow { id: string; item: string; sold: number; cost: number; date: string; }

export function DailySalesTrackerTool() {
  const [item, setItem] = useState("");
  const [sold, setSold] = useState("");
  const [cost, setCost] = useState("");
  const [rows, setRows] = useState<SaleRow[]>([]);

  useEffect(() => {
    const saved = loadOfflineWork<SaleRow[]>("daily_sales");
    if (saved) setRows(saved);
  }, []);

  const addSale = () => {
    if (!item.trim() || !sold) return;
    const next = [{ id: String(Date.now()), item: item.trim(), sold: Number(sold), cost: Number(cost || 0), date: new Date().toLocaleDateString() }, ...rows];
    setRows(next); saveOfflineWork("daily_sales", next);
    setItem(""); setSold(""); setCost("");
  };

  const totalRev = rows.reduce((s, r) => s + r.sold, 0);
  const totalCost = rows.reduce((s, r) => s + r.cost, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center">
        <div><div className="text-xs text-emerald-800">Total Sales</div><div className="text-lg font-extrabold">{totalRev.toLocaleString()}</div></div>
        <div><div className="text-xs text-emerald-800">Costs</div><div className="text-lg font-extrabold text-amber-700">{totalCost.toLocaleString()}</div></div>
        <div><div className="text-xs text-emerald-800">Net Profit</div><div className="text-lg font-extrabold text-emerald-700">{(totalRev - totalCost).toLocaleString()}</div></div>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
        <input value={item} onChange={(e) => setItem(e.target.value)} placeholder="Item / Customer" className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm sm:col-span-2" />
        <input type="number" value={sold} onChange={(e) => setSold(e.target.value)} placeholder="Selling Price" className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
        <input type="number" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="Your Cost" className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
      </div>
      <button type="button" onClick={addSale} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white"><Plus className="h-4 w-4" /> Log Sale</button>
      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs">
            <div><strong className="text-slate-900">{r.item}</strong> <span className="text-slate-400">• {r.date}</span></div>
            <div className="flex items-center gap-3">
              <span className="font-bold text-emerald-700">Profit: {(r.sold - r.cost).toLocaleString()}</span>
              <button type="button" onClick={() => { const next = rows.filter((x) => x.id !== r.id); setRows(next); saveOfflineWork("daily_sales", next); }} className="text-red-500"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PriceCalculatorTool() {
  const [costPrice, setCostPrice] = useState(5000);
  const [transport, setTransport] = useState(1000);
  const [packaging, setPackaging] = useState(500);
  const [desiredProfit, setDesiredProfit] = useState(2500);

  const landedCost = costPrice + transport + packaging;
  const sellingPrice = landedCost + desiredProfit;
  const marginPct = sellingPrice > 0 ? (desiredProfit / sellingPrice) * 100 : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div><label className="text-xs font-bold text-slate-700">Product Cost Price</label><input type="number" value={costPrice} onChange={(e) => setCostPrice(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" /></div>
        <div><label className="text-xs font-bold text-slate-700">Transport / Waybill</label><input type="number" value={transport} onChange={(e) => setTransport(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" /></div>
        <div><label className="text-xs font-bold text-slate-700">Packaging / Fees</label><input type="number" value={packaging} onChange={(e) => setPackaging(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" /></div>
        <div><label className="text-xs font-bold text-slate-700">Profit Wanted Per Sale</label><input type="number" value={desiredProfit} onChange={(e) => setDesiredProfit(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" /></div>
      </div>
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:grid-cols-3">
        <div><div className="text-xs text-emerald-800">Total Cost</div><div className="text-xl font-extrabold">{landedCost.toLocaleString()}</div></div>
        <div><div className="text-xs text-emerald-800">Sell At</div><div className="text-xl font-extrabold text-emerald-700">{sellingPrice.toLocaleString()}</div></div>
        <div><div className="text-xs text-emerald-800">Profit Margin</div><div className="text-xl font-extrabold">{marginPct.toFixed(1)}%</div></div>
      </div>
    </div>
  );
}