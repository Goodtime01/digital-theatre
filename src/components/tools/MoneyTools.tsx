"use client";
import { useEffect, useState } from "react";
import { consumeUsage, loadOfflineWork, saveOfflineWork } from "@/lib/appState";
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