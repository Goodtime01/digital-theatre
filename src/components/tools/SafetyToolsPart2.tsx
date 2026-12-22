"use client";
import { useState } from "react";
import { fetchWithTimeout, triggerBlobDownload } from "@/lib/browserUtils";
import { parsePhoneNumberFromString, CountryCode } from "libphonenumber-js";
import { Copy, Check, Download, Upload, Loader2, Landmark, PhoneCall } from "lucide-react";

const NIGERIAN_BANKS = [
  { name: "Access Bank", code: "044" },
  { name: "First Bank of Nigeria", code: "011" },
  { name: "GTBank (Guaranty Trust)", code: "058" },
  { name: "UBA (United Bank for Africa)", code: "033" },
  { name: "Zenith Bank", code: "057" },
  { name: "OPay (Paycom)", code: "999992" },
  { name: "PalmPay", code: "999991" },
  { name: "Kuda Microfinance Bank", code: "50211" },
  { name: "Moniepoint MFB", code: "50515" },
  { name: "Fidelity Bank", code: "070" },
  { name: "FCMB", code: "214" },
  { name: "Stanbic IBTC Bank", code: "221" },
  { name: "Sterling Bank", code: "232" },
  { name: "Union Bank", code: "032" },
  { name: "Wema Bank", code: "035" },
  { name: "Polaris Bank", code: "076" },
  { name: "Ecobank Nigeria", code: "050" },
  { name: "Providus Bank", code: "101" },
];

function getNigerianCarrierHint(national: string) {
  const p4 = national.replace(/\D/g, "").slice(0, 4);
  if (["0803", "0806", "0703", "0706", "0813", "0816", "0810", "0814", "0903", "0906", "0913", "0916"].includes(p4)) return "MTN Nigeria (original prefix)";
  if (["0802", "0808", "0708", "0812", "0701", "0902", "0901", "0904", "0907", "0912"].includes(p4)) return "Airtel Nigeria (original prefix)";
  if (["0805", "0807", "0705", "0815", "0811", "0905", "0915"].includes(p4)) return "Glo Nigeria (original prefix)";
  if (["0809", "0818", "0817", "0909", "0908"].includes(p4)) return "9mobile (original prefix)";
  return null;
}

export function PhoneCheckerTool() {
  const [phoneInput, setPhoneInput] = useState("");
  const [defaultCountry, setDefaultCountry] = useState<CountryCode>("NG");
  const [info, setInfo] = useState<{
    valid: boolean; country: string; type: string; international: string; national: string; carrierHint: string | null;
  } | null>(null);
  const [error, setError] = useState("");

  const checkPhone = () => {
    setError("");
    const parsed = parsePhoneNumberFromString(phoneInput.trim(), defaultCountry);
    if (!parsed) {
      setInfo(null);
      return setError("Could not recognize that phone number format.");
    }
    const national = parsed.formatNational();
    setInfo({
      valid: parsed.isValid(),
      country: parsed.country || "Unknown",
      type: parsed.getType() || "MOBILE / UNKNOWN",
      international: parsed.formatInternational(),
      national,
      carrierHint: parsed.country === "NG" ? getNigerianCarrierHint(national) : null,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <select value={defaultCountry} onChange={(e) => setDefaultCountry(e.target.value as CountryCode)} className="rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm font-semibold">
          <option value="NG">🇳🇬 Nigeria (+234)</option><option value="US">🇺🇸 USA (+1)</option><option value="GB">🇬🇧 UK (+44)</option>
          <option value="GH">🇬🇭 Ghana (+233)</option><option value="KE">🇰🇪 Kenya (+254)</option><option value="ZA">🇿🇦 South Africa (+27)</option><option value="IN">🇮🇳 India (+91)</option>
        </select>
        <input type="tel" value={phoneInput} onChange={(e) => setPhoneInput(e.target.value)} placeholder="Enter number (e.g. 08031234567)" className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm" />
        <button type="button" onClick={checkPhone} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white">
          <PhoneCall className="h-4 w-4" /> Check Number
        </button>
      </div>
      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      {info && (
        <div className="grid grid-cols-1 gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm sm:grid-cols-2">
          <div><strong>Valid Number:</strong> {info.valid ? "✅ Yes" : "❌ Invalid"}</div>
          <div><strong>Country Code:</strong> {info.country}</div>
          <div><strong>Line Type:</strong> {info.type}</div>
          <div><strong>International:</strong> {info.international}</div>
          <div><strong>Local Format:</strong> {info.national}</div>
          {info.carrierHint && <div><strong>Network:</strong> {info.carrierHint}</div>}
        </div>
      )}
    </div>
  );
}

function validateIbanMod97(raw: string) {
  const iban = raw.replace(/\s+/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(iban)) return false;
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  const numeric = rearranged.replace(/[A-Z]/g, (ch) => String(ch.charCodeAt(0) - 55));
  let remainder = 0;
  for (let i = 0; i < numeric.length; i++) remainder = (remainder * 10 + Number(numeric[i])) % 97;
  return remainder === 1;
}

export function BankCheckerTool() {
  const [mode, setMode] = useState<"nuban" | "iban">("nuban");
  const [bankCode, setBankCode] = useState("058");
  const [accountNumber, setAccountNumber] = useState("");
  const [iban, setIban] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const verifyAccount = async () => {
    if (loading) return;
    setError(""); setResult("");
    setLoading(true);
    try {
      if (mode === "iban") {
        if (!validateIbanMod97(iban)) { setError("Invalid IBAN checksum."); return; }
        if (!navigator.onLine) { setResult("IBAN format is VALID (connect online for live bank lookup)."); return; }
      }
      const res = await fetchWithTimeout(
        "/api/safety/resolve-bank",
        { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode, bankCode, accountNumber, iban }) },
        10000
      );
      const data = await res.json();
      if (!res.ok) setError(data.error || "Verification failed.");
      else if (mode === "nuban") setResult(data.liveResolved ? `Account Holder: ${data.accountName} (${data.accountNumber})` : data.message);
      else setResult(`Valid IBAN • Bank: ${data.bankName} • BIC: ${data.bic} ${data.city}`);
    } catch {
      setError("Network timeout while verifying account. Please retry.");
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button type="button" onClick={() => { setMode("nuban"); setResult(""); setError(""); }} className={`rounded-xl px-4 py-2 text-xs font-bold ${mode === "nuban" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700"}`}>🇳🇬 Nigerian Bank (NUBAN)</button>
        <button type="button" onClick={() => { setMode("iban"); setResult(""); setError(""); }} className={`rounded-xl px-4 py-2 text-xs font-bold ${mode === "iban" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700"}`}>🌍 International IBAN</button>
      </div>
      {mode === "nuban" ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <select value={bankCode} onChange={(e) => setBankCode(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm">
            {NIGERIAN_BANKS.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
          </select>
          <input type="text" maxLength={10} value={accountNumber} onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ""))} placeholder="10-digit account number" className="rounded-xl border border-slate-300 px-4 py-3 text-sm" />
        </div>
      ) : (
        <input type="text" value={iban} onChange={(e) => setIban(e.target.value)} placeholder="Paste IBAN (e.g. GB29NWBK60161331926819)" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm" />
      )}
      <button type="button" onClick={verifyAccount} disabled={loading} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Landmark className="h-4 w-4" />} Verify Account Name
      </button>
      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      {result && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-900">{result}</div>}
    </div>
  );
}

export function ScreenshotOcrTool() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  const extractText = async () => {
    if (!imageFile || running) return;
    setRunning(true); setProgress(5); setText("");
    let worker: { recognize: (img: File) => Promise<{ data: { text: string } }>; terminate: () => Promise<unknown> } | null = null;
    try {
      const { createWorker } = await import("tesseract.js");
      worker = await createWorker("eng", 1, {
        logger: (m) => { if (m.status === "recognizing text" && typeof m.progress === "number") setProgress(Math.round(m.progress * 100)); },
      });
      const { data } = await worker.recognize(imageFile);
      setText(data.text.trim() || "No readable text found in this screenshot.");
    } catch {
      setText("Failed to extract text. Check connection on first OCR run and try a clearer image.");
    } finally {
      if (worker) await worker.terminate().catch(() => {});
      setRunning(false);
    }
  };

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center">
        <Upload className="h-8 w-8 text-emerald-600" />
        <span className="mt-2 text-sm font-bold text-slate-800">{imageFile ? imageFile.name : "Upload Screenshot or Photo"}</span>
        <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
      </label>
      <button type="button" onClick={extractText} disabled={!imageFile || running} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {running && <Loader2 className="h-4 w-4 animate-spin" />}
        {running ? `Extracting... ${progress}%` : "Extract Text"}
      </button>
      {text && (
        <div className="space-y-3">
          <textarea rows={7} value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm" />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied!" : "Copy Text"}
            </button>
            <button type="button" onClick={() => triggerBlobDownload(new Blob([text], { type: "text/plain" }), "extracted-text.txt")} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800">
              <Download className="h-4 w-4" /> Download .txt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}