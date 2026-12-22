"use client";
import { useState } from "react";
import { canvasToBlob, releaseCanvas, triggerBlobDownload } from "@/lib/browserUtils";
import { fileToJpegBytes } from "./DocumentToolsPart1";
import { Upload, Download, Loader2 } from "lucide-react";

function savePdf(bytes: Uint8Array, name: string) {
  triggerBlobDownload(new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" }), name);
}

export function MergePdfTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [outBytes, setOutBytes] = useState<Uint8Array | null>(null);
  const [error, setError] = useState("");

  const merge = async () => {
    if (files.length < 2 || busy) return;
    setBusy(true); setError("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const merged = await PDFDocument.create();
      for (const f of files) {
        const src = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
        (await merged.copyPages(src, src.getPageIndices())).forEach((p) => merged.addPage(p));
      }
      setOutBytes(await merged.save());
    } catch {
      setError("Could not merge one of the PDFs. Ensure none are corrupted or password-locked.");
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center">
        <Upload className="h-8 w-8 text-emerald-600" />
        <span className="mt-2 text-sm font-bold text-slate-800">{files.length ? `${files.length} PDFs chosen` : "Select 2 or More PDFs"}</span>
        <input type="file" multiple accept="application/pdf" className="hidden" onChange={(e) => setFiles(Array.from(e.target.files || []))} />
      </label>
      <button type="button" onClick={merge} disabled={files.length < 2 || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Merge PDFs
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {outBytes && (
        <button type="button" onClick={() => savePdf(outBytes, "merged.pdf")} className="ml-3 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white">
          <Download className="h-4 w-4" /> Download Merged PDF
        </button>
      )}
    </div>
  );
}

export function SplitPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [range, setRange] = useState("1-2");
  const [busy, setBusy] = useState(false);
  const [outBytes, setOutBytes] = useState<Uint8Array | null>(null);
  const [error, setError] = useState("");

  const split = async () => {
    if (!file || busy) return;
    setBusy(true); setError("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const total = src.getPageCount();
      const indices = new Set<number>();
      range.split(",").forEach((part) => {
        const clean = part.trim();
        if (clean.includes("-")) {
          const [a, b] = clean.split("-").map(Number);
          for (let i = Math.max(1, a); i <= Math.min(total, b); i++) indices.add(i - 1);
        } else {
          const n = Number(clean);
          if (n >= 1 && n <= total) indices.add(n - 1);
        }
      });
      if (!indices.size) return setError(`Enter valid page numbers between 1 and ${total}.`);
      const out = await PDFDocument.create();
      (await out.copyPages(src, Array.from(indices))).forEach((p) => out.addPage(p));
      setOutBytes(await out.save());
    } catch {
      setError("Could not split this PDF. Check if the file is valid.");
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center">
        <Upload className="h-8 w-8 text-emerald-600" />
        <span className="mt-2 text-sm font-bold text-slate-800">{file ? file.name : "Upload PDF to Split"}</span>
        <input type="file" accept="application/pdf" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </label>
      <div><label className="text-xs font-bold text-slate-700">Pages to Extract (e.g. 1-3, 5)</label><input type="text" value={range} onChange={(e) => setRange(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" /></div>
      <button type="button" onClick={split} disabled={!file || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Extract Pages
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {outBytes && (
        <button type="button" onClick={() => savePdf(outBytes, "split.pdf")} className="ml-3 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white">
          <Download className="h-4 w-4" /> Download Extracted PDF
        </button>
      )}
    </div>
  );
}

export function CompressPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [outBytes, setOutBytes] = useState<Uint8Array | null>(null);
  const [error, setError] = useState("");

  const compress = async () => {
    if (!file || busy) return;
    setBusy(true); setError("");
    let srcPdf: { numPages: number; getPage: (n: number) => Promise<unknown>; destroy: () => Promise<void> } | null = null;
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
      const loaded = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      srcPdf = loaded;
      const { PDFDocument } = await import("pdf-lib");
      const outPdf = await PDFDocument.create();
      for (let p = 1; p <= loaded.numPages; p++) {
        const page = await loaded.getPage(p);
        const vp = page.getViewport({ scale: 1.15 });
        const canvas = document.createElement("canvas");
        canvas.width = vp.width; canvas.height = vp.height;
        try {
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas unavailable.");
          await page.render({ canvasContext: ctx, viewport: vp }).promise;
          const jpgBlob = await canvasToBlob(canvas, "image/jpeg", 0.65);
          const jpgImg = await outPdf.embedJpg(new Uint8Array(await jpgBlob.arrayBuffer()));
          outPdf.addPage([vp.width, vp.height]).drawImage(jpgImg, { x: 0, y: 0, width: vp.width, height: vp.height });
        } finally {
          releaseCanvas(canvas);
        }
      }
      setOutBytes(await outPdf.save({ useObjectStreams: true }));
    } catch {
      setError("Compression failed. Ensure this PDF is not password-protected.");
    } finally {
      if (srcPdf) await srcPdf.destroy().catch(() => {});
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center">
        <Upload className="h-8 w-8 text-emerald-600" />
        <span className="mt-2 text-sm font-bold text-slate-800">{file ? `${file.name} (${(file.size / 1024).toFixed(0)} KB)` : "Upload Large PDF to Shrink"}</span>
        <input type="file" accept="application/pdf" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </label>
      <button type="button" onClick={compress} disabled={!file || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Compress PDF
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {outBytes && (
        <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm font-bold text-emerald-900">New Size: {(outBytes.length / 1024).toFixed(0)} KB (from {(file!.size / 1024).toFixed(0)} KB)</p>
          <button type="button" onClick={() => savePdf(outBytes, "compressed.pdf")} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white">
            <Download className="h-4 w-4" /> Download Compressed PDF
          </button>
        </div>
      )}
    </div>
  );
}

export function RemovePdfPasswordTool() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [outBytes, setOutBytes] = useState<Uint8Array | null>(null);
  const [error, setError] = useState("");

  const unlock = async () => {
    if (!file || busy) return;
    setBusy(true); setError("");
    let srcPdf: { destroy: () => Promise<void> } | null = null;
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
      const loaded = await pdfjs.getDocument({ data: await file.arrayBuffer(), password }).promise;
      srcPdf = loaded;
      const { PDFDocument } = await import("pdf-lib");
      const outPdf = await PDFDocument.create();
      for (let p = 1; p <= loaded.numPages; p++) {
        const page = await loaded.getPage(p);
        const vp = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement("canvas");
        canvas.width = vp.width; canvas.height = vp.height;
        try {
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas unavailable.");
          await page.render({ canvasContext: ctx, viewport: vp }).promise;
          const jpgBlob = await canvasToBlob(canvas, "image/jpeg", 0.9);
          const jpgImg = await outPdf.embedJpg(new Uint8Array(await jpgBlob.arrayBuffer()));
          outPdf.addPage([vp.width, vp.height]).drawImage(jpgImg, { x: 0, y: 0, width: vp.width, height: vp.height });
        } finally {
          releaseCanvas(canvas);
        }
      }
      setOutBytes(await outPdf.save());
    } catch { setError("Incorrect password for this PDF."); }
    finally {
      if (srcPdf) await srcPdf.destroy().catch(() => {});
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center">
        <Upload className="h-8 w-8 text-emerald-600" />
        <span className="mt-2 text-sm font-bold text-slate-800">{file ? file.name : "Upload Locked PDF"}</span>
        <input type="file" accept="application/pdf" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </label>
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter current PDF password to unlock permanently" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm" />
      <button type="button" onClick={unlock} disabled={!file || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Unlock PDF Forever
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {outBytes && (
        <button type="button" onClick={() => savePdf(outBytes, "unlocked.pdf")} className="ml-3 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white">
          <Download className="h-4 w-4" /> Download Unlocked PDF
        </button>
      )}
    </div>
  );
}

export function IdToPdfTool() {
  const [front, setFront] = useState<File | null>(null);
  const [back, setBack] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [outBytes, setOutBytes] = useState<Uint8Array | null>(null);
  const [error, setError] = useState("");

  const build = async () => {
    if (!front || busy) return;
    setBusy(true); setError("");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([595, 842]);
      const fImg = await pdfDoc.embedJpg(await fileToJpegBytes(front));
      const fScale = Math.min(440 / fImg.width, 320 / fImg.height);
      const fw = fImg.width * fScale, fh = fImg.height * fScale;
      page.drawImage(fImg, { x: (595 - fw) / 2, y: back ? 460 : (842 - fh) / 2, width: fw, height: fh });
      if (back) {
        const bImg = await pdfDoc.embedJpg(await fileToJpegBytes(back));
        const bScale = Math.min(440 / bImg.width, 320 / bImg.height);
        const bw = bImg.width * bScale, bh = bImg.height * bScale;
        page.drawImage(bImg, { x: (595 - bw) / 2, y: 100, width: bw, height: bh });
      }
      setOutBytes(await pdfDoc.save());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not generate ID PDF.");
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-5 text-center">
          <Upload className="h-6 w-6 text-emerald-600" />
          <span className="mt-2 text-xs font-bold text-slate-800">{front ? front.name : "1. Front of ID / Certificate"}</span>
          <input type="file" accept="image/*" className="hidden" onChange={(e) => setFront(e.target.files?.[0] || null)} />
        </label>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center">
          <Upload className="h-6 w-6 text-slate-500" />
          <span className="mt-2 text-xs font-bold text-slate-700">{back ? back.name : "2. Back of ID (Optional)"}</span>
          <input type="file" accept="image/*" className="hidden" onChange={(e) => setBack(e.target.files?.[0] || null)} />
        </label>
      </div>
      <button type="button" onClick={build} disabled={!front || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Generate A4 ID/Certificate PDF
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {outBytes && (
        <button type="button" onClick={() => savePdf(outBytes, "id-document.pdf")} className="ml-3 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white">
          <Download className="h-4 w-4" /> Download A4 PDF
        </button>
      )}
    </div>
  );
}