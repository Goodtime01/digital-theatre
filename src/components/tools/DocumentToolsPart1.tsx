"use client";
import { useState } from "react";
import { consumeUsage } from "@/lib/appState";
import { Upload, Download, Loader2, Copy, Check } from "lucide-react";

function saveBlob(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
}

async function getPdfJs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
  return pdfjs;
}

export async function fileToJpegBytes(file: File): Promise<Uint8Array> {
  const img = new Image();
  img.src = URL.createObjectURL(file);
  await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error("Invalid image")); });
  const c = document.createElement("canvas");
  c.width = img.width; c.height = img.height;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0);
  const blob = await new Promise<Blob>((res) => c.toBlob((b) => res(b!), "image/jpeg", 0.9));
  return new Uint8Array(await blob.arrayBuffer());
}

export function PdfToWordTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [docxBlob, setDocxBlob] = useState<Blob | null>(null);
  const [error, setError] = useState("");

  const convert = async () => {
    if (!file) return;
    const { allowed } = consumeUsage();
    if (!allowed) return;
    setBusy(true); setError("");
    try {
      const pdfjs = await getPdfJs();
      const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      const { Document, Packer, Paragraph, TextRun } = await import("docx");
      const paragraphs = [];
      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        const text = content.items.map((i) => ("str" in i ? i.str : "")).join(" ").trim();
        paragraphs.push(new Paragraph({ children: [new TextRun({ text: text || `[Page ${p}]`, size: 22 })] }));
      }
      setDocxBlob(await Packer.toBlob(new Document({ sections: [{ children: paragraphs }] })));
    } catch {
      setError("Could not convert PDF. Scanned image PDFs should use 'Image to Word (OCR)'.");
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center">
        <Upload className="h-8 w-8 text-emerald-600" />
        <span className="mt-2 text-sm font-bold text-slate-800">{file ? file.name : "Upload PDF File"}</span>
        <input type="file" accept="application/pdf" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </label>
      <button onClick={convert} disabled={!file || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Convert to Word (.docx)
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {docxBlob && (
        <button onClick={() => saveBlob(docxBlob, "converted.docx")} className="ml-3 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white">
          <Download className="h-4 w-4" /> Download .docx
        </button>
      )}
    </div>
  );
}

export function WordToPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [error, setError] = useState("");

  const convert = async () => {
    if (!file) return;
    const { allowed } = consumeUsage();
    if (!allowed) return;
    setBusy(true); setError("");
    try {
      const mammoth = await import("mammoth");
      const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const lines = doc.splitTextToSize(value || "Empty document", 515);
      let y = 45;
      lines.forEach((line: string) => {
        if (y > 790) { doc.addPage(); y = 45; }
        doc.text(line, 40, y); y += 16;
      });
      setPdfBlob(doc.output("blob"));
    } catch { setError("Upload a valid .docx Word document."); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center">
        <Upload className="h-8 w-8 text-emerald-600" />
        <span className="mt-2 text-sm font-bold text-slate-800">{file ? file.name : "Upload Word Document (.docx)"}</span>
        <input type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </label>
      <button onClick={convert} disabled={!file || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Convert to PDF
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {pdfBlob && (
        <button onClick={() => saveBlob(pdfBlob, "word-converted.pdf")} className="ml-3 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white">
          <Download className="h-4 w-4" /> Download PDF
        </button>
      )}
    </div>
  );
}



export function PdfToImageTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [images, setImages] = useState<string[]>([]);

  const convert = async () => {
    if (!file) return;
    const { allowed } = consumeUsage();
    if (!allowed) return;
    setBusy(true); setImages([]);
    try {
      const pdfjs = await getPdfJs();
      const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      const urls: string[] = [];
      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const vp = page.getViewport({ scale: 1.6 });
        const canvas = document.createElement("canvas");
        canvas.width = vp.width; canvas.height = vp.height;
        await page.render({ canvasContext: canvas.getContext("2d")!, viewport: vp }).promise;
        urls.push(canvas.toDataURL("image/png"));
      }
      setImages(urls);
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center">
        <Upload className="h-8 w-8 text-emerald-600" />
        <span className="mt-2 text-sm font-bold text-slate-800">{file ? file.name : "Upload PDF File"}</span>
        <input type="file" accept="application/pdf" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </label>
      <button onClick={convert} disabled={!file || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Export Pages as PNG
      </button>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {images.map((src, i) => (
          <div key={i} className="space-y-2 rounded-xl border border-slate-200 p-3">
            <img src={src} alt={`Page ${i + 1}`} className="w-full rounded-lg border" />
            <a href={src} download={`page-${i + 1}.png`} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white">
              <Download className="h-3.5 w-3.5" /> Save Page {i + 1}
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ImageToPdfTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);

  const convert = async () => {
    if (!files.length) return;
    const { allowed } = consumeUsage();
    if (!allowed) return;
    setBusy(true);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const pdfDoc = await PDFDocument.create();
      for (const f of files) {
        const img = await pdfDoc.embedJpg(await fileToJpegBytes(f));
        const page = pdfDoc.addPage([595, 842]);
        const scale = Math.min(535 / img.width, 782 / img.height);
        const w = img.width * scale, h = img.height * scale;
        page.drawImage(img, { x: (595 - w) / 2, y: (842 - h) / 2, width: w, height: h });
      }
      const bytes = await pdfDoc.save();
      setPdfBlob(new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" }));
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center">
        <Upload className="h-8 w-8 text-emerald-600" />
        <span className="mt-2 text-sm font-bold text-slate-800">{files.length ? `${files.length} image(s) selected` : "Select 1 or More Photos"}</span>
        <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => setFiles(Array.from(e.target.files || []))} />
      </label>
      <button onClick={convert} disabled={!files.length || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Create PDF
      </button>
      {pdfBlob && (
        <button onClick={() => saveBlob(pdfBlob, "photos.pdf")} className="ml-3 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white">
          <Download className="h-4 w-4" /> Download PDF
        </button>
      )}
    </div>
  );
}

export function ImageToWordTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [docxBlob, setDocxBlob] = useState<Blob | null>(null);
  const [copied, setCopied] = useState(false);

  const runOcr = async () => {
    if (!file) return;
    const { allowed } = consumeUsage();
    if (!allowed) return;
    setBusy(true);
    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng");
      const { data } = await worker.recognize(file);
      await worker.terminate();
      const extracted = data.text.trim() || "No readable text found.";
      setText(extracted);
      const { Document, Packer, Paragraph, TextRun } = await import("docx");
      const doc = new Document({ sections: [{ children: extracted.split("\n").map((line) => new Paragraph({ children: [new TextRun(line)] })) }] });
      setDocxBlob(await Packer.toBlob(doc));
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center">
        <Upload className="h-8 w-8 text-emerald-600" />
        <span className="mt-2 text-sm font-bold text-slate-800">{file ? file.name : "Upload Photo or Scanned Document"}</span>
        <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </label>
      <button onClick={runOcr} disabled={!file || busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Scan to Word (.docx)
      </button>
      {text && (
        <div className="space-y-3">
          <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm" />
          <div className="flex flex-wrap gap-2">
            {docxBlob && <button onClick={() => saveBlob(docxBlob, "scanned.docx")} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white"><Download className="h-4 w-4" /> Download .docx</button>}
            <button onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied!" : "Copy Text"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}