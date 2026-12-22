"use client";
import { useEffect, useRef, useState } from "react";
import { doc, setDoc, getDoc, deleteDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { canvasToBlob, decodeImage, fetchWithTimeout, releaseCanvas, triggerBlobDownload } from "@/lib/browserUtils";
import { Copy, Check, Download, ShieldCheck, ShieldAlert, AlertTriangle, Lock, Eye, Upload, Loader2 } from "lucide-react";
import { PhoneCheckerTool, BankCheckerTool, ScreenshotOcrTool } from "./SafetyToolsPart2";

export default function SafetyTools({ slug }: { slug: string }) {
  switch (slug) {
    case "secret-note": return <SecretNoteTool />;
    case "link-checker": return <LinkCheckerTool />;
    case "fake-receipt-checker": return <FakeReceiptCheckerTool />;
    case "phone-checker": return <PhoneCheckerTool />;
    case "bank-account-checker": return <BankCheckerTool />;
    case "screenshot-to-text": return <ScreenshotOcrTool />;
    default: return null;
  }
}

function withTimeout<T>(promise: Promise<T>, ms = 10000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error("Network timeout. Please try again.")), ms)),
  ]);
}

function toBase64(buf: ArrayBuffer | Uint8Array) {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64(str: string) {
  const pad = str.replace(/-/g, "+").replace(/_/g, "/") + "==".slice(0, (4 - (str.length % 4)) % 4);
  const bin = atob(pad);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function deriveAesKey(secretBytes: Uint8Array, password: string, salt: Uint8Array) {
  const combined = new Uint8Array([...secretBytes, ...new TextEncoder().encode(password)]);
  const baseKey = await crypto.subtle.importKey("raw", combined as BufferSource, "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as BufferSource, iterations: 100000, hash: "SHA-256" },
    baseKey, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
  );
}

function SecretNoteTool() {
  const [viewId, setViewId] = useState<string | null>(null);
  const [urlKey, setUrlKey] = useState("");
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [expiryHours, setExpiryHours] = useState("24");
  const [generatedUrl, setGeneratedUrl] = useState("");
  const [readPassword, setReadPassword] = useState("");
  const [needsPassword, setNeedsPassword] = useState(false);
  const [decryptedText, setDecryptedText] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const hashKey = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("key") || "";
    if (id) { setViewId(id); setUrlKey(hashKey); }
  }, []);

  const createNote = async () => {
    if (loading) return;
    if (!message.trim()) return setStatus("Type a secret message first.");
    if (!isFirebaseConfigured || !db) return setStatus("Firebase is not connected yet.");
    setLoading(true); setStatus("");
    try {
      const secretBytes = crypto.getRandomValues(new Uint8Array(24));
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const aesKey = await deriveAesKey(secretBytes, password, salt);
      const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv as BufferSource }, aesKey, new TextEncoder().encode(message));
      const noteId = toBase64(crypto.getRandomValues(new Uint8Array(9)));
      await withTimeout(setDoc(doc(db, "secret_notes", noteId), {
        ciphertext: toBase64(encrypted), iv: toBase64(iv), salt: toBase64(salt),
        hasPassword: Boolean(password), expiresAt: Date.now() + Number(expiryHours) * 3600 * 1000, createdAt: Date.now(),
      }));
      setGeneratedUrl(`${window.location.origin}/tools/secret-note?id=${noteId}#key=${toBase64(secretBytes)}`);
      setMessage(""); setPassword("");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Failed to save note. Check internet and Firestore rules.");
    } finally { setLoading(false); }
  };

  const revealNote = async () => {
    if (!viewId || !db || loading) return;
    setLoading(true); setStatus("");
    try {
      const ref = doc(db, "secret_notes", viewId);
      const snap = await withTimeout(getDoc(ref));
      if (!snap.exists()) return setStatus("Note does not exist or already self-destructed.");
      const data = snap.data();
      if (Date.now() > Number(data.expiresAt)) { await deleteDoc(ref).catch(() => {}); return setStatus("This note has expired."); }
      if (data.hasPassword && !readPassword) { setNeedsPassword(true); return setStatus("Enter the password below."); }
      const aesKey = await deriveAesKey(fromBase64(urlKey), readPassword, fromBase64(data.salt));
      const plainBuf = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: fromBase64(data.iv) as BufferSource }, aesKey, fromBase64(data.ciphertext) as BufferSource
      );
      await deleteDoc(ref);
      setDecryptedText(new TextDecoder().decode(plainBuf));
    } catch (e) {
      setStatus(e instanceof Error && e.message.includes("timeout") ? e.message : "Wrong password or corrupted decryption link.");
    } finally { setLoading(false); }
  };

  if (viewId) {
    return (
      <div className="space-y-4">
        {!decryptedText ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-center">
            <Lock className="mx-auto h-8 w-8 text-amber-600" />
            <h2 className="mt-2 text-lg font-bold text-slate-900">Read &amp; Destroy Secret Note</h2>
            <p className="mt-1 text-sm text-slate-600">Once revealed, this note is decrypted and <strong>deleted forever</strong>.</p>
            {needsPassword && <input type="password" value={readPassword} onChange={(e) => setReadPassword(e.target.value)} placeholder="Enter note password..." className="mt-4 w-full max-w-xs rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm" />}
            <div className="mt-4">
              <button type="button" onClick={revealNote} disabled={loading} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-50">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />} Reveal Secret Note
              </button>
            </div>
            {status && <p className="mt-3 text-sm font-medium text-red-600">{status}</p>}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">Decrypted! Permanently deleted from server.</div>
            <textarea readOnly rows={6} value={decryptedText} className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm" />
            <button type="button" onClick={() => { navigator.clipboard.writeText(decryptedText); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied!" : "Copy Message"}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type your confidential message..." className="w-full rounded-xl border border-slate-300 p-3.5 text-sm" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Optional password" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
        <select value={expiryHours} onChange={(e) => setExpiryHours(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm">
          <option value="1">Expire: 1 Hour</option><option value="24">Expire: 24 Hours</option><option value="72">Expire: 3 Days</option><option value="168">Expire: 7 Days</option>
        </select>
      </div>
      <button type="button" onClick={createNote} disabled={loading} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-50">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />} Create Encrypted 1-View Link
      </button>
      {status && <p className="text-sm font-medium text-red-600">{status}</p>}
      {generatedUrl && (
        <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-xs font-bold text-emerald-800">Secret Link Ready (Deletes after 1 view):</p>
          <input readOnly value={generatedUrl} className="w-full rounded-lg border bg-white px-3 py-2 text-xs" />
          <button type="button" onClick={() => { navigator.clipboard.writeText(generatedUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white">
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copied ? "Copied!" : "Copy Secret Link"}
          </button>
        </div>
      )}
    </div>
  );
}

function LinkCheckerTool() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ verdict: string; riskScore: number; host: string; finalUrl: string; flags: string[] } | null>(null);
  const [error, setError] = useState("");

  const checkLink = async () => {
    if (loading) return;
    if (!url.trim()) return setError("Paste a website link first.");
    setLoading(true); setError(""); setResult(null);
    try {
      const res = await fetchWithTimeout(
        "/api/safety/check-link",
        { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) },
        10000
      );
      const data = await res.json();
      if (!res.ok) setError(data.error || "Check failed.");
      else setResult(data);
    } catch {
      setError("Network timeout checking link. Try again.");
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste suspicious link..." className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm" />
        <button type="button" onClick={checkLink} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />} Check Link
        </button>
      </div>
      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      {result && (
        <div className={`space-y-3 rounded-2xl border p-5 ${result.riskScore >= 50 ? "border-red-200 bg-red-50" : result.riskScore >= 20 ? "border-amber-200 bg-amber-50" : "border-emerald-200 bg-emerald-50"}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-extrabold text-slate-900">
              {result.riskScore >= 50 ? <ShieldAlert className="h-6 w-6 text-red-600" /> : result.riskScore >= 20 ? <AlertTriangle className="h-6 w-6 text-amber-600" /> : <ShieldCheck className="h-6 w-6 text-emerald-600" />}
              {result.verdict}
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold shadow-sm">Risk: {result.riskScore}/100</span>
          </div>
          <p className="text-xs text-slate-700"><strong>Domain:</strong> {result.host}</p>
          <ul className="list-disc space-y-1 pl-5 text-xs text-slate-700">{result.flags.map((f, idx) => <li key={idx}>{f}</li>)}</ul>
        </div>
      )}
    </div>
  );
}

function FakeReceiptCheckerTool() {
  const [previewUrl, setPreviewUrl] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState<{ softwareFlags: string[]; anomalyScore: number; dimensions: string; verdict: string } | null>(null);
  const elaCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); };
  }, [previewUrl]);

  const inspectImage = async (file: File) => {
    if (analyzing) return;
    setAnalyzing(true); setError(""); setReport(null);
    let revoke = () => {};
    let origCanvas: HTMLCanvasElement | null = null;
    let recompCanvas: HTMLCanvasElement | null = null;
    try {
      const ascii = new TextDecoder("latin1").decode(new Uint8Array(await file.slice(0, 65536).arrayBuffer()));
      const editors = ["Photoshop", "GIMP", "Canva", "PicsArt", "PixelLab", "Snapseed", "InShot", "Corel", "Lightroom"];
      const softwareFlags = editors.filter((ed) => ascii.toLowerCase().includes(ed.toLowerCase()));

      const decoded = await decodeImage(file);
      revoke = decoded.revoke;
      setPreviewUrl(URL.createObjectURL(file));

      const w = Math.min(decoded.width, 700);
      const h = Math.max(1, Math.round((decoded.height / decoded.width) * w));
      origCanvas = document.createElement("canvas"); origCanvas.width = w; origCanvas.height = h;
      const origCtx = origCanvas.getContext("2d");
      if (!origCtx) throw new Error("Canvas unavailable.");
      origCtx.drawImage(decoded.img, 0, 0, w, h);

      const recompImg = new Image();
      recompImg.src = origCanvas.toDataURL("image/jpeg", 0.9);
      await new Promise<void>((res, rej) => {
        recompImg.onload = () => res();
        recompImg.onerror = () => rej(new Error("ELA pass failed."));
      });

      recompCanvas = document.createElement("canvas"); recompCanvas.width = w; recompCanvas.height = h;
      const recompCtx = recompCanvas.getContext("2d");
      if (!recompCtx) throw new Error("Canvas unavailable.");
      recompCtx.drawImage(recompImg, 0, 0, w, h);

      const d1 = origCtx.getImageData(0, 0, w, h).data;
      const d2 = recompCtx.getImageData(0, 0, w, h).data;
      let highDiffPixels = 0;
      const elaCanvas = elaCanvasRef.current;
      if (elaCanvas) {
        elaCanvas.width = w; elaCanvas.height = h;
        const elaCtx = elaCanvas.getContext("2d");
        if (elaCtx) {
          const out = elaCtx.createImageData(w, h);
          for (let i = 0; i < d1.length; i += 4) {
            const dr = Math.abs(d1[i] - d2[i]), dg = Math.abs(d1[i + 1] - d2[i + 1]), db = Math.abs(d1[i + 2] - d2[i + 2]);
            if ((dr + dg + db) / 3 > 18) highDiffPixels++;
            out.data[i] = Math.min(255, dr * 15); out.data[i + 1] = Math.min(255, dg * 15); out.data[i + 2] = Math.min(255, db * 15); out.data[i + 3] = 255;
          }
          elaCtx.putImageData(out, 0, 0);
        }
      }
      const anomalyScore = Math.min(100, Math.round(((highDiffPixels / (w * h)) * 100) * 4 + softwareFlags.length * 40));
      const verdict = softwareFlags.length > 0 || anomalyScore >= 45 ? "Warning: Editing Traces Detected" : anomalyScore >= 20 ? "Moderate Anomalies — Inspect Heatmap" : "Consistent Structure (Still Verify With Bank App!)";
      setReport({ softwareFlags, anomalyScore, dimensions: `${decoded.width} × ${decoded.height}px`, verdict });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload a valid PNG or JPG screenshot.");
    } finally {
      revoke();
      releaseCanvas(origCanvas);
      releaseCanvas(recompCanvas);
      setAnalyzing(false);
    }
  };

  const saveMap = async () => {
    if (!elaCanvasRef.current) return;
    const blob = await canvasToBlob(elaCanvasRef.current, "image/png");
    triggerBlobDownload(blob, "receipt-ela-map.png");
  };

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center">
        <Upload className="h-8 w-8 text-emerald-600" />
        <span className="mt-2 text-sm font-bold text-slate-800">Upload Receipt or Payment Screenshot</span>
        <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && inspectImage(e.target.files[0])} />
      </label>
      {analyzing && <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700"><Loader2 className="h-4 w-4 animate-spin" /> Running ELA scan...</div>}
      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      {report && (
        <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-wrap justify-between gap-2"><h3 className="font-extrabold">{report.verdict}</h3><span className="rounded-full bg-white px-3 py-1 text-xs font-bold">Tamper: {report.anomalyScore}%</span></div>
          {report.softwareFlags.length > 0 && <p className="rounded-lg bg-red-100 p-2 text-xs font-bold text-red-800">Editor found: {report.softwareFlags.join(", ")}</p>}
        </div>
      )}
      <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${previewUrl ? "" : "hidden"}`}>
        <div><p className="mb-1 text-xs font-bold text-slate-600">Original</p>{previewUrl && <img src={previewUrl} alt="Receipt" className="w-full rounded-xl border" />}</div>
        <div>
          <div className="mb-1 flex justify-between"><p className="text-xs font-bold text-slate-600">ELA Heatmap</p>{report && <button type="button" onClick={saveMap} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700"><Download className="h-3.5 w-3.5" /> Save Map</button>}</div>
          <canvas ref={elaCanvasRef} className="w-full rounded-xl border bg-black" />
        </div>
      </div>
    </div>
  );
}