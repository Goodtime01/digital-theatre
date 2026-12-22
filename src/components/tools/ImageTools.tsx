"use client";
import { useState } from "react";
import imageCompression from "browser-image-compression";
import { canvasToBlob, decodeImage, releaseCanvas, triggerBlobDownload } from "@/lib/browserUtils";
import { Upload, Download, Loader2 } from "lucide-react";

export default function ImageTools({ slug }: { slug: string }) {
  switch (slug) {
    case "background-remover": return <BackgroundRemoverTool />;
    case "image-compressor": return <ImageCompressorTool />;
    case "image-resizer": return <ImageResizerTool />;
    case "image-converter": return <ImageConverterTool />;
    default: return null;
  }
}

function BackgroundRemoverTool() {
  const [file, setFile] = useState<File | null>(null);
  const [tolerance, setTolerance] = useState(42);
  const [doneBlob, setDoneBlob] = useState<Blob | null>(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const removeBg = async () => {
    if (!file || busy) return;
    setBusy(true); setError("");
    let revoke = () => {};
    let canvas: HTMLCanvasElement | null = null;
    try {
      const decoded = await decodeImage(file);
      revoke = decoded.revoke;
      const scale = Math.min(1, 1400 / Math.max(decoded.width, decoded.height));
      const w = Math.max(1, Math.round(decoded.width * scale));
      const h = Math.max(1, Math.round(decoded.height * scale));
      canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable.");
      ctx.drawImage(decoded.img, 0, 0, w, h);
      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;
      const corners = [0, (w - 1) * 4, (h - 1) * w * 4, (w * h - 1) * 4];
      let br = 0, bg = 0, bb = 0;
      corners.forEach((idx) => { br += d[idx]; bg += d[idx + 1]; bb += d[idx + 2]; });
      br /= 4; bg /= 4; bb /= 4;
      const maxDist = tolerance * 2.5;
      for (let i = 0; i < d.length; i += 4) {
        const dist = Math.hypot(d[i] - br, d[i + 1] - bg, d[i + 2] - bb);
        if (dist < maxDist) d[i + 3] = 0;
        else if (dist < maxDist + 20) d[i + 3] = Math.round(((dist - maxDist) / 20) * 255);
      }
      ctx.putImageData(imgData, 0, 0);
      const blob = await canvasToBlob(canvas, "image/png");
      if (preview) URL.revokeObjectURL(preview);
      setDoneBlob(blob);
      setPreview(URL.createObjectURL(blob));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to remove background.");
    } finally {
      revoke();
      releaseCanvas(canvas);
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center">
        <Upload className="h-8 w-8 text-emerald-600" />
        <span className="mt-2 text-sm font-bold text-slate-800">{file ? file.name : "Upload Photo (Plain background works best)"}</span>
        <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </label>
      <div>
        <label className="text-xs font-bold text-slate-700">Removal Strength: {tolerance}</label>
        <input type="range" min={15} max={90} value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))} className="mt-1 w-full accent-emerald-600" />
      </div>
      <button type="button" onClick={removeBg} disabled={!file || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Remove Background
      </button>
      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      {doneBlob && preview && (
        <div className="space-y-3 rounded-2xl border border-emerald-200 bg-slate-100 p-4">
          <img src={preview} alt="Transparent cutout" className="max-h-72 rounded-xl border bg-white object-contain" />
          <button type="button" onClick={() => triggerBlobDownload(doneBlob, "no-background.png")} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white">
            <Download className="h-4 w-4" /> Download Transparent PNG
          </button>
        </div>
      )}
    </div>
  );
}

function ImageCompressorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [maxMb, setMaxMb] = useState("0.3");
  const [busy, setBusy] = useState(false);
  const [outFile, setOutFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  const compress = async () => {
    if (!file || busy) return;
    setBusy(true); setError("");
    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: Number(maxMb) || 0.3,
        maxWidthOrHeight: 1920,
        useWebWorker: false,
      });
      setOutFile(compressed);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Compression failed.");
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center">
        <Upload className="h-8 w-8 text-emerald-600" />
        <span className="mt-2 text-sm font-bold text-slate-800">{file ? `${file.name} (${(file.size / 1024).toFixed(1)} KB)` : "Upload Image to Compress"}</span>
        <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </label>
      <select value={maxMb} onChange={(e) => setMaxMb(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm">
        <option value="0.1">~100 KB (Super Small)</option>
        <option value="0.3">~300 KB (Balanced Quality)</option>
        <option value="0.8">~800 KB (High Quality)</option>
      </select>
      <button type="button" onClick={compress} disabled={!file || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Compress Image
      </button>
      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      {outFile && (
        <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm font-bold text-emerald-900">Reduced from {(file!.size / 1024).toFixed(1)} KB → {(outFile.size / 1024).toFixed(1)} KB!</p>
          <button type="button" onClick={() => triggerBlobDownload(outFile, `compressed-${file!.name}`)} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white">
            <Download className="h-4 w-4" /> Download Compressed Image
          </button>
        </div>
      )}
    </div>
  );
}

function ImageResizerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [width, setWidth] = useState(1080);
  const [height, setHeight] = useState(1080);
  const [busy, setBusy] = useState(false);
  const [doneBlob, setDoneBlob] = useState<Blob | null>(null);
  const [error, setError] = useState("");

  const resize = async () => {
    if (!file || busy) return;
    setBusy(true); setError("");
    let revoke = () => {};
    let canvas: HTMLCanvasElement | null = null;
    try {
      const decoded = await decodeImage(file);
      revoke = decoded.revoke;
      const w = Math.max(16, Math.min(4096, width));
      const h = Math.max(16, Math.min(4096, height));
      canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable.");
      ctx.drawImage(decoded.img, 0, 0, w, h);
      setDoneBlob(await canvasToBlob(canvas, "image/png"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Resize failed.");
    } finally {
      revoke();
      releaseCanvas(canvas);
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center">
        <Upload className="h-8 w-8 text-emerald-600" />
        <span className="mt-2 text-sm font-bold text-slate-800">{file ? file.name : "Upload Image to Resize"}</span>
        <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </label>
      <div className="flex flex-wrap gap-2">
        {[
          { label: "Instagram (1080×1080)", w: 1080, h: 1080 },
          { label: "WhatsApp DP (500×500)", w: 500, h: 500 },
          { label: "Passport (600×600)", w: 600, h: 600 },
          { label: "YouTube (1280×720)", w: 1280, h: 720 },
        ].map((p) => (
          <button key={p.label} type="button" onClick={() => { setWidth(p.w); setHeight(p.h); }} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
            {p.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="text-xs font-bold text-slate-700">Width (px)</label><input type="number" value={width} onChange={(e) => setWidth(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" /></div>
        <div><label className="text-xs font-bold text-slate-700">Height (px)</label><input type="number" value={height} onChange={(e) => setHeight(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" /></div>
      </div>
      <button type="button" onClick={resize} disabled={!file || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Resize Image
      </button>
      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      {doneBlob && (
        <button type="button" onClick={() => triggerBlobDownload(doneBlob, `resized-${width}x${height}.png`)} className="ml-3 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white">
          <Download className="h-4 w-4" /> Download ({width}×{height})
        </button>
      )}
    </div>
  );
}

function ImageConverterTool() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<"image/png" | "image/jpeg" | "image/webp">("image/png");
  const [busy, setBusy] = useState(false);
  const [doneBlob, setDoneBlob] = useState<Blob | null>(null);
  const [error, setError] = useState("");

  const convert = async () => {
    if (!file || busy) return;
    setBusy(true); setError("");
    let revoke = () => {};
    let canvas: HTMLCanvasElement | null = null;
    try {
      const decoded = await decodeImage(file);
      revoke = decoded.revoke;
      const scale = Math.min(1, 2400 / Math.max(decoded.width, decoded.height));
      const w = Math.max(1, Math.round(decoded.width * scale));
      const h = Math.max(1, Math.round(decoded.height * scale));
      canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable.");
      if (format === "image/jpeg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h); }
      ctx.drawImage(decoded.img, 0, 0, w, h);
      setDoneBlob(await canvasToBlob(canvas, format, 0.92));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Conversion failed.");
    } finally {
      revoke();
      releaseCanvas(canvas);
      setBusy(false);
    }
  };

  const ext = format.split("/")[1];
  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center">
        <Upload className="h-8 w-8 text-emerald-600" />
        <span className="mt-2 text-sm font-bold text-slate-800">{file ? file.name : "Upload JPG, PNG or WEBP Image"}</span>
        <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </label>
      <select value={format} onChange={(e) => setFormat(e.target.value as "image/png" | "image/jpeg" | "image/webp")} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold">
        <option value="image/png">Convert to PNG</option>
        <option value="image/jpeg">Convert to JPG</option>
        <option value="image/webp">Convert to WEBP</option>
      </select>
      <button type="button" onClick={convert} disabled={!file || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Convert Now
      </button>
      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      {doneBlob && (
        <button type="button" onClick={() => triggerBlobDownload(doneBlob, `converted.${ext === "jpeg" ? "jpg" : ext}`)} className="ml-3 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white">
          <Download className="h-4 w-4" /> Download .{ext === "jpeg" ? "jpg" : ext}
        </button>
      )}
    </div>
  );
}