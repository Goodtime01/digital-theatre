import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TOOLS } from "@/data/tools";
import ToolShell from "@/components/ToolShell";
import SafetyTools from "@/components/tools/SafetyTools";
import ImageTools from "@/components/tools/ImageTools";
import DocumentTools from "@/components/tools/DocumentTools";
import TextAiTools from "@/components/tools/TextAiTools";
import LanguageTools from "@/components/tools/LanguageTools";
import MoneyTools from "@/components/tools/MoneyTools";
import WhatsappTools from "@/components/tools/WhatsappTools";
import EverydayTools from "@/components/tools/EverydayTools";
import BusinessTools from "@/components/tools/BusinessTools";

export async function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) return { title: "Tool Not Found — Hustler Tools" };

  return {
    title: `${tool.name} — Free Online Tool | Hustler Tools`,
    description: `${tool.description} Fast, mobile-friendly. Solve everyday hustle in 1 click.`,
    keywords: [tool.name, ...tool.keywords, "Hustler Tools", "free online tools"],
  };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) notFound();

  return (
    <ToolShell title={tool.name} description={tool.description} offlineReady={tool.offlineReady}>
      {tool.categoryId === "safety" && <SafetyTools slug={tool.slug} />}
      {tool.categoryId === "image" && <ImageTools slug={tool.slug} />}
      {tool.categoryId === "document" && <DocumentTools slug={tool.slug} />}
      {tool.categoryId === "text-ai" && <TextAiTools slug={tool.slug} />}
      {tool.categoryId === "language" && <LanguageTools slug={tool.slug} />}
      {tool.categoryId === "money" && <MoneyTools slug={tool.slug} />}
      {tool.categoryId === "whatsapp" && <WhatsappTools slug={tool.slug} />}
      {tool.categoryId === "everyday" && <EverydayTools slug={tool.slug} />}
      {tool.categoryId === "business" && <BusinessTools slug={tool.slug} />}
    </ToolShell>
  );
}