"use client";
import { BriefToPdfTool, InvoiceGeneratorTool, ReceiptGeneratorTool, BusinessNameGenTool, LogoMakerTool } from "./BusinessToolsPart1";
import { CvMakerTool, CoverLetterTool, DailySalesTrackerTool, PriceCalculatorTool } from "./BusinessToolsPart2";

export default function BusinessTools({ slug }: { slug: string }) {
  switch (slug) {
    case "brief-to-pdf": return <BriefToPdfTool />;
    case "invoice-generator": return <InvoiceGeneratorTool />;
    case "receipt-generator": return <ReceiptGeneratorTool />;
    case "business-name-generator": return <BusinessNameGenTool />;
    case "logo-maker": return <LogoMakerTool />;
    case "cv-maker": return <CvMakerTool />;
    case "cover-letter-generator": return <CoverLetterTool />;
    case "daily-sales-tracker": return <DailySalesTrackerTool />;
    case "price-calculator": return <PriceCalculatorTool />;
    default: return null;
  }
}