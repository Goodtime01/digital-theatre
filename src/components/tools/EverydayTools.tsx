"use client";
import { useState } from "react";
import { consumeUsage } from "@/lib/appState";
import { Copy, Check, Download, RefreshCw, Plus, Trash2 } from "lucide-react";

export default function EverydayTools({ slug }: { slug: string }) {
  switch (slug) {
    case "fuel-cost-calculator": return <FuelCostTool />;
    case "solar-calculator": return <SolarCalculatorTool />;
    case "qr-code-generator": return <QrCodeTool />;
    case "password-generator": return <PasswordGenTool />;
    case "age-calculator": return <AgeCalculatorTool />;
    case "love-calculator": return <LoveCalculatorTool />;
    default: return null;
  }
}

function FuelCostTool() {
  const [distanceKm, setDistanceKm] = useState(120);
  const [kmPerLiter, setKmPerLiter] = useState(11);
  const [pricePerLiter, setPricePerLiter] = useState(1050);
  const [riders, setRiders] = useState(1);

  const liters = kmPerLiter > 0 ? distanceKm / kmPerLiter : 0;
  const totalCost = liters * pricePerLiter;
  const perPerson = riders > 0 ? totalCost / riders : totalCost;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div><label className="text-xs font-bold text-slate-700">Trip Distance (km)</label><input type="number" value={distanceKm} onChange={(e) => setDistanceKm(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" /></div>
        <div><label className="text-xs font-bold text-slate-700">Car Efficiency (km/L)</label><input type="number" value={kmPerLiter} onChange={(e) => setKmPerLiter(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" /></div>
        <div><label className="text-xs font-bold text-slate-700">Fuel Price per Liter</label><input type="number" value={pricePerLiter} onChange={(e) => setPricePerLiter(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" /></div>
        <div><label className="text-xs font-bold text-slate-700">Split Cost (People)</label><input type="number" min={1} value={riders} onChange={(e) => setRiders(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" /></div>
      </div>
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:grid-cols-3">
        <div><div className="text-xs text-emerald-800">Fuel Needed</div><div className="text-xl font-extrabold">{liters.toFixed(1)} L</div></div>
        <div><div className="text-xs text-emerald-800">Total Fuel Cost</div><div className="text-xl font-extrabold text-emerald-700">{totalCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div></div>
        <div><div className="text-xs text-emerald-800">Cost Per Person</div><div className="text-xl font-extrabold">{perPerson.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div></div>
      </div>
    </div>
  );
}

function SolarCalculatorTool() {
  const [items, setItems] = useState([
    { name: "LED Bulbs (10W)", watts: 10, qty: 6, hours: 8 },
    { name: "Standing Fan", watts: 60, qty: 2, hours: 8 },
    { name: "TV + Decoder", watts: 100, qty: 1, hours: 6 },
    { name: "Laptop / POS", watts: 65, qty: 1, hours: 8 },
  ]);
  const [panelWatts, setPanelWatts] = useState(400);

  const totalWatts = items.reduce((s, i) => s + i.watts * i.qty, 0);
  const dailyWh = items.reduce((s, i) => s + i.watts * i.qty * i.hours, 0);
  const inverterKva = Math.max(1, Math.ceil((totalWatts * 1.4) / 800) * 0.5);
  const panelsNeeded = Math.max(1, Math.ceil((dailyWh * 1.3) / (panelWatts * 4.5)));
  const batteryAh12v = Math.ceil((dailyWh * 1.3) / 12);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-200 p-2.5 text-xs">
            <input value={item.name} onChange={(e) => { const c = [...items]; c[idx].name = e.target.value; setItems(c); }} className="col-span-5 rounded-lg border px-2 py-1.5 font-semibold" />
            <input type="number" value={item.watts} onChange={(e) => { const c = [...items]; c[idx].watts = Number(e.target.value); setItems(c); }} className="col-span-2 rounded-lg border px-2 py-1.5" />
            <input type="number" value={item.qty} onChange={(e) => { const c = [...items]; c[idx].qty = Number(e.target.value); setItems(c); }} className="col-span-2 rounded-lg border px-2 py-1.5" />
            <input type="number" value={item.hours} onChange={(e) => { const c = [...items]; c[idx].hours = Number(e.target.value); setItems(c); }} className="col-span-2 rounded-lg border px-2 py-1.5" />
            <button onClick={() => setItems(items.filter((_, i) => i !== idx))} className="col-span-1 text-red-500"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        <button onClick={() => setItems([...items, { name: "Appliance", watts: 50, qty: 1, hours: 5 }])} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
          <Plus className="h-4 w-4" /> Add Appliance (Name • Watts • Qty • Hours)
        </button>
      </div>
      <select value={panelWatts} onChange={(e) => setPanelWatts(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold">
        <option value={300}>300W Panels</option><option value={400}>400W Panels</option><option value={550}>550W Panels</option>
      </select>
      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:grid-cols-4">
        <div><div className="text-xs text-emerald-800">Total Load</div><div className="text-lg font-extrabold">{totalWatts} W</div></div>
        <div><div className="text-xs text-emerald-800">Inverter</div><div className="text-lg font-extrabold text-emerald-700">{inverterKva} kVA</div></div>
        <div><div className="text-xs text-emerald-800">{panelWatts}W Panels</div><div className="text-lg font-extrabold text-emerald-700">{panelsNeeded} Panels</div></div>
        <div><div className="text-xs text-emerald-800">Battery (12V)</div><div className="text-lg font-extrabold">{batteryAh12v} Ah</div></div>
      </div>
    </div>
  );
}