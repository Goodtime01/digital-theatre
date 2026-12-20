import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import Navbar from "@/components/Navbar";
import PwaRegistrar from "@/components/PwaRegistrar";

export const metadata: Metadata = {
  title: "Hustler Tools — Solve Everyday Hustle in 1 Click",
  description:
    "49+ fast, mobile-first tools for PDF conversion, AI writing, fake receipt checking, invoices, WhatsApp links, loans & more.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#059669",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const adsenseId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  return (
    <html lang="en">
      <head>
        {adsenseId && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseId}`}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <PwaRegistrar />
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 pb-16 pt-6">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500">
          <p className="font-semibold text-slate-700">Hustler Tools — Solve everyday hustle in 1 click</p>
          <div className="mt-2 flex justify-center gap-4 font-semibold text-emerald-700">
            <Link href="/about" className="hover:underline">About &amp; Terms</Link>
            <Link href="/privacy" className="hover:underline">Privacy Policy</Link>
            <Link href="/pricing" className="hover:underline">Pro Pricing</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}