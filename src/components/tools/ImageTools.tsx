"use client";
import { useRef, useState } from "react";
import imageCompression from "browser-image-compression";
import { consumeUsage } from "@/lib/appState";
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

function downloadBlob(blob: Blob, filename: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

function BackgroundRemoverTool() {
  const [file, setFile] = useState<File | null>(null);
  const [tolerance, setTolerance] = useState(42);
  const [doneUrl, setDoneUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const removeBg = async () => {
    if (!file) return;
    const { allowed } = consumeUsage();
    if (!allowed) return;
    setBusy(true);
    try {
      const img = new Image();
      img.src = URL.createObjectURL(file);
      await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error("fail")); });
      const canvas = canvasRef.current || document.createElement("canvas");
      canvas.width = img.width; canvas.height = img.height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, img.width, img.height);
      const d = imgData.data;
      const corners = [0, (img.width - 1) * 4, (img.height - 1) * img.width * 4, (img.width * img.height - 1) * 4];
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
      setDoneUrl(canvas.toDataURL("image/png"));
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center">
        <Upload className="h-8 w-8 text-emerald-600" />
        <span className="mt-2 text-sm font-bold text-slate-800">{file ? file.name : "Upload Photo (Works best on plain backgrounds)"}</span>
        <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </label>
      <div>
        <label className="text-xs font-bold text-slate-700">Removal Strength: {tolerance}</label>
        <input type="range" min={15} max={90} value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))} className="mt-1 w-full accent-emerald-600" />
      </div>
      <button onClick={removeBg} disabled={!file || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Remove Background
      </button>
      <canvas ref={canvasRef} className="hidden" />
      {doneUrl && (
        <div className="space-y-3 rounded-2xl border border-emerald-200 bg-slate-100 p-4">
          <img src={doneUrl} alt="Transparent cutout" className="max-h-72 rounded-xl border bg-white object-contain" />
          <a href={doneUrl} download="no-background.png" className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white">
            <Download className="h-4 w-4" /> Download Transparent PNG
          </a>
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

  const compress = async () => {
    if (!file) return;
    const { allowed } = consumeUsage();
    if (!allowed) return;
    setBusy(true);
    try {
      const compressed = await imageCompression(file, { maxSizeMB: Number(maxMb) || 0.3, maxWidthOrHeight: 1920, useWebWorker: true });
      setOutFile(compressed);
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
      <button onClick={compress} disabled={!file || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Compress Image
      </button>
      {outFile && (
        <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm font-bold text-emerald-900">Reduced from {(file!.size / 1024).toFixed(1)} KB → {(outFile.size / 1024).toFixed(1)} KB!</p>
          <button onClick={() => downloadBlob(outFile, `compressed-${file!.name}`)} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white">
            <Download className="h-4 w-4" /> Download Compressed Image
          </button>
        </div>
      )}
    </div>
  );
}