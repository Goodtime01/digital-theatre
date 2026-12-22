import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import { TOOLS } from "@/data/tools";
import ToolShell from "@/components/ToolShell";

const LoadingBox = () => (
  <div className="py-8 text-center text-sm font-medium text-slate-500">Loading tool...</div>
);

const SafetyTools = dynamic(() => import("@/components/tools/SafetyTools"), { loading: LoadingBox });
const ImageTools = dynamic(() => import("@/components/tools/ImageTools"), { loading: LoadingBox });
const DocumentTools = dynamic(() => import("@/components/tools/DocumentTools"), { loading: LoadingBox });
const TextAiTools = dynamic(() => import("@/components/tools/TextAiTools"), { loading: LoadingBox });
const LanguageTools = dynamic(() => import("@/components/tools/LanguageTools"), { loading: LoadingBox });
const MoneyTools = dynamic(() => import("@/components/tools/MoneyTools"), { loading: LoadingBox });
const WhatsappTools = dynamic(() => import("@/components/tools/WhatsappTools"), { loading: LoadingBox });
const EverydayTools = dynamic(() => import("@/components/tools/EverydayTools"), { loading: LoadingBox });
const BusinessTools = dynamic(() => import("@/components/tools/BusinessTools"), { loading: LoadingBox });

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