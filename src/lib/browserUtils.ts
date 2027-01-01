"use client";

export function isNativeAppShell(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.location.protocol === "capacitor:" ||
    (window.location.hostname === "localhost" && window.location.port !== "3000")
  );
}

export function apiUrl(path: string): string {
  if (isNativeAppShell() && path.startsWith("/api/")) {
    const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://digital-theatre.name.ng").replace(/\/$/, "");
    return `${base}${path}`;
  }
  return path;
}

export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 10000
): Promise<Response> {
  const target = typeof input === "string" ? apiUrl(input) : input;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(target, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function decodeImage(file: File): Promise<{
  img: HTMLImageElement;
  width: number;
  height: number;
  revoke: () => void;
}> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Could not decode image. Use JPG, PNG, or WEBP."));
    });
    return {
      img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      revoke: () => URL.revokeObjectURL(url),
    };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type = "image/png",
  quality = 0.92
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Export failed — try a smaller image."))),
      type,
      quality
    );
  });
}

export function releaseCanvas(canvas: HTMLCanvasElement | null) {
  if (!canvas) return;
  canvas.width = 0;
  canvas.height = 0;
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}