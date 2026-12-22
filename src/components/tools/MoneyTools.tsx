"use client";
import { useEffect, useState } from "react";
import { loadOfflineWork, saveOfflineWork } from "@/lib/appState";
import { fetchWithTimeout } from "@/lib/browserUtils";
import { ArrowLeftRight, Plus, Trash2, CheckCircle2, RefreshCw } from "lucide-react";

export default function MoneyTools({ slug }: { slug: string }) {
  switch (slug) {
    case "loan-calculator": return <LoanCalculatorTool />;
    case "savings-calculator": return <SavingsTrackerTool />;
    case "currency-converter": return <CurrencyConverterTool />;
    default: return null;
  }
}

function LoanCalculatorTool() {
  const [amount, setAmount] = useState(100000);
  const [rate, setRate] = useState(5);
  const [ratePeriod, setRatePeriod] = useState<"monthly" | "yearly">("monthly");
  const [months, setMonths] = useState(6);
  const [method, setMethod] = useState<"reducing" | "flat">("flat");

  const monthlyRate = (ratePeriod === "yearly" ? rate / 12 : rate) / 100;
  let monthlyPayment = 0, totalPayback = 0, totalInterest = 0;

  if (amount > 0 && months > 0) {
    if (method === "flat") {
      totalInterest = amount * monthlyRate * months;
      totalPayback = amount + totalInterest;
      monthlyPayment = totalPayback / months;
    } else if (monthlyRate === 0) {
      totalPayback = amount; monthlyPayment = amount / months;
    } else {
      monthlyPayment = (amount * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
      totalPayback = monthlyPayment * months;
      totalInterest = totalPayback - amount;
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div><label className="text-xs font-bold text-slate-700">Amount Borrowed</label><input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" /></div>
        <div><label className="text-xs font-bold text-slate-700">Duration (Months)</label><input type="number" min={1} value={months} onChange={(e) => setMonths(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" /></div>
        <div>
          <label className="text-xs font-bold text-slate-700">Interest Rate (%)</label>
          <div className="mt-1 flex gap-2">
            <input type="number" step="0.1" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
            <select value={ratePeriod} onChange={(e) => setRatePeriod(e.target.value as "monthly" | "yearly")} className="rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-bold">
              <option value="monthly">/ Month</option><option value="yearly">/ Year</option>
            </select>
          </div>
        </div>
        <div>
          <label className="text-xs font-bold text-slate-700">Interest Type</label>
          <select value={method} onChange={(e) => setMethod(e.target.value as "reducing" | "flat")} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold">
            <option value="flat">Flat Interest (Microfinance)</option>
            <option value="reducing">Reducing Balance (Bank Loan)</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:grid-cols-3">
        <div><div className="text-xs font-semibold text-emerald-800">Monthly Payback</div><div className="text-xl font-extrabold">{monthlyPayment.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div></div>
        <div><div className="text-xs font-semibold text-emerald-800">Total Interest</div><div className="text-xl font-extrabold text-amber-700">{totalInterest.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div></div>
        <div><div className="text-xs font-semibold text-emerald-800">Total You Pay Back</div><div className="text-xl font-extrabold text-emerald-700">{totalPayback.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div></div>
      </div>
    </div>
  );
}

interface MemberRow { id: string; name: string; paidThisRound: boolean; collected: boolean; }

function SavingsTrackerTool() {
  const [groupName, setGroupName] = useState("Office Ajo / Contribution");
  const [contribution, setContribution] = useState(10000);
  const [newName, setNewName] = useState("");
  const [members, setMembers] = useState<MemberRow[]>([
    { id: "1", name: "Member 1 (You)", paidThisRound: true, collected: false },
    { id: "2", name: "Member 2", paidThisRound: false, collected: false },
  ]);

  useEffect(() => {
    const saved = loadOfflineWork<{ groupName: string; contribution: number; members: MemberRow[] }>("savings");
    if (saved) { setGroupName(saved.groupName); setContribution(saved.contribution); setMembers(saved.members); }
  }, []);

  const persist = (g: string, c: number, m: MemberRow[]) => saveOfflineWork("savings", { groupName: g, contribution: c, members: m });

  const addMember = () => {
    if (!newName.trim()) return;
    const next = [...members, { id: String(Date.now()), name: newName.trim(), paidThisRound: false, collected: false }];
    setMembers(next); setNewName(""); persist(groupName, contribution, next);
  };

  const toggle = (id: string, field: "paidThisRound" | "collected") => {
    const next = members.map((m) => (m.id === id ? { ...m, [field]: !m[field] } : m));
    setMembers(next); persist(groupName, contribution, next);
  };

  const paidCount = members.filter((m) => m.paidThisRound).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input value={groupName} onChange={(e) => { setGroupName(e.target.value); persist(e.target.value, contribution, members); }} placeholder="Group Name" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold" />
        <input type="number" value={contribution} onChange={(e) => { const v = Number(e.target.value); setContribution(v); persist(groupName, v, members); }} placeholder="Amount per person" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
      </div>
      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
        <div><div className="text-xs text-emerald-800">Paid This Round</div><div className="text-lg font-extrabold">{(paidCount * contribution).toLocaleString()} / {(members.length * contribution).toLocaleString()}</div></div>
        <div><div className="text-xs text-emerald-800">Members Paid</div><div className="text-lg font-extrabold text-emerald-700">{paidCount} of {members.length}</div></div>
      </div>
      <div className="flex gap-2">
        <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Add member name..." className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
        <button type="button" onClick={addMember} className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white"><Plus className="h-4 w-4" /> Add</button>
      </div>
      <div className="space-y-2">
        {members.map((m, idx) => (
          <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3">
            <span className="text-sm font-bold text-slate-800">{idx + 1}. {m.name}</span>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => toggle(m.id, "paidThisRound")} className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${m.paidThisRound ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"}`}>{m.paidThisRound ? "✓ Paid" : "Mark Paid"}</button>
              <button type="button" onClick={() => toggle(m.id, "collected")} className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${m.collected ? "bg-amber-500 text-white" : "bg-slate-100 text-slate-600"}`}><CheckCircle2 className="h-3.5 w-3.5" /> {m.collected ? "Collected" : "Not Collected"}</button>
              <button type="button" onClick={() => { const next = members.filter((x) => x.id !== m.id); setMembers(next); persist(groupName, contribution, next); }} className="rounded p-1 text-red-500"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const FALLBACK_RATES: Record<string, number> = {
  USD: 1, NGN: 1500, GBP: 0.79, EUR: 0.92, GHS: 15.2, KES: 129, ZAR: 18.1, CAD: 1.4, INR: 85, AED: 3.67,
};

function CurrencyConverterTool() {
  const [amount, setAmount] = useState(100);
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("NGN");
  const [rates, setRates] = useState<Record<string, number>>(FALLBACK_RATES);
  const [sourceNote, setSourceNote] = useState("Loading live rates...");
  const [loading, setLoading] = useState(false);

  const fetchRates = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetchWithTimeout("https://open.er-api.com/v6/latest/USD", {}, 7000);
      const data = await res.json();
      if (data?.rates) {
        setRates(data.rates);
        try { localStorage.setItem("ht_fx_rates", JSON.stringify({ rates: data.rates, time: new Date().toLocaleString() })); } catch { /* ignore */ }
        setSourceNote(`Live rates updated: ${new Date().toLocaleTimeString()}`);
      }
    } catch {
      try {
        const cached = localStorage.getItem("ht_fx_rates");
        if (cached) { const p = JSON.parse(cached); setRates(p.rates); setSourceNote(`Cached rates (${p.time})`); }
        else setSourceNote("Using fallback rates");
      } catch { setSourceNote("Using fallback rates"); }
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchRates(); }, []);
  const converted = ((amount || 0) / (rates[from] || 1)) * (rates[to] || 1);
  const codes = ["USD", "NGN", "GBP", "EUR", "GHS", "KES", "ZAR", "CAD", "INR", "AED"];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold" />
        <select value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold">{codes.map((c) => <option key={c} value={c}>{c}</option>)}</select>
        <select value={to} onChange={(e) => setTo(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold">{codes.map((c) => <option key={c} value={c}>{c}</option>)}</select>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
        <div>
          <div className="text-xs font-semibold text-emerald-800">{amount.toLocaleString()} {from} =</div>
          <div className="text-3xl font-extrabold text-slate-900">{converted.toLocaleString(undefined, { maximumFractionDigits: 2 })} {to}</div>
          <div className="mt-1 text-xs text-slate-500">{sourceNote}</div>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => { setFrom(to); setTo(from); }} className="inline-flex items-center gap-1 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-700"><ArrowLeftRight className="h-4 w-4" /> Swap</button>
          <button type="button" onClick={fetchRates} disabled={loading} className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50"><RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh</button>
        </div>
      </div>
    </div>
  );
}