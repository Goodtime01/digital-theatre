"use client";
import { PdfToWordTool, WordToPdfTool, PdfToImageTool, ImageToPdfTool, ImageToWordTool } from "./DocumentToolsPart1";
import { MergePdfTool, SplitPdfTool, CompressPdfTool, RemovePdfPasswordTool, IdToPdfTool } from "./DocumentToolsPart2";

export default function DocumentTools({ slug }: { slug: string }) {
  switch (slug) {
    case "pdf-to-word": return <PdfToWordTool />;
    case "word-to-pdf": return <WordToPdfTool />;
    case "pdf-to-image": return <PdfToImageTool />;
    case "image-to-pdf": return <ImageToPdfTool />;
    case "image-to-word": return <ImageToWordTool />;
    case "merge-pdf": return <MergePdfTool />;
    case "split-pdf": return <SplitPdfTool />;
    case "compress-pdf": return <CompressPdfTool />;
    case "remove-pdf-password": return <RemovePdfPasswordTool />;
    case "id-to-pdf": return <IdToPdfTool />;
    default: return null;
  }
}