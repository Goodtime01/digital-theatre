"use client";
import { canvasToBlob, decodeImage, fetchWithTimeout, releaseCanvas } from "@/lib/browserUtils";

async function fileToCompactBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  let revoke = () => {};
  let canvas: HTMLCanvasElement | null = null;
  try {
    const decoded = await decodeImage(file);
    revoke = decoded.revoke;
    const scale = Math.min(1, 1400 / Math.max(decoded.width, decoded.height));
    const w = Math.max(1, Math.round(decoded.width * scale));
    const h = Math.max(1, Math.round(decoded.height * scale));
    canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable.");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(decoded.img, 0, 0, w, h);
    const blob = await canvasToBlob(canvas, "image/jpeg", 0.85);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return { base64: btoa(bin), mimeType: "image/jpeg" };
  } finally {
    revoke();
    releaseCanvas(canvas);
  }
}

export async function runSmartOcr(file: File, onStatus: (msg: string) => void): Promise<string> {
  if (navigator.onLine) {
    try {
      onStatus("Reading screenshot...");
      const { base64, mimeType } = await fileToCompactBase64(file);
      const res = await fetchWithTimeout(
        "/api/ai/ocr",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64, mimeType }),
        },
        12000
      );
      const data = await res.json();
      if (data?.text) return String(data.text).trim();
    } catch {
      // Fall back to lightweight local OCR
    }
  }

  onStatus("Loading local OCR (~2 MB)...");
  let worker: { recognize: (img: File) => Promise<{ data: { text: string } }>; terminate: () => Promise<unknown> } | null = null;
  try {
    const { createWorker } = await import("tesseract.js");
    worker = await createWorker("eng", 1, {
      langPath: "https://tessdata.projectnaptha.com/4.0.0_fast",
      logger: (m) => {
        if (m.status === "recognizing text" && typeof m.progress === "number") {
          onStatus(`Reading text... ${Math.round(m.progress * 100)}%`);
        } else if (m.status) {
          onStatus(`${m.status}...`);
        }
      },
    });
    const result = await Promise.race([
      worker.recognize(file),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("OCR timed out on slow network. Please retry.")), 30000)
      ),
    ]);
    return result.data.text.trim() || "No readable text found in this screenshot.";
  } finally {
    if (worker) await worker.terminate().catch(() => {});
  }
}