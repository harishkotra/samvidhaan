import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { article21 } from "@/data/article-21";
import { Journey } from "@/components/article/journey";
import { loadContextPack } from "@/lib/context/pack";

export const metadata: Metadata = {
  title: "Article 21 · Protection of life and personal liberty",
  description:
    "A historical journey through the interpretation of Article 21, from A.K. Gopalan to Puttaswamy and beyond.",
};

export function generateStaticParams() {
  return [{ number: article21.slug }];
}

export default async function ArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { number } = await params;
  if (number !== article21.slug) notFound();

  const query = await searchParams;
  const initialQuestion =
    typeof query.q === "string" ? query.q.slice(0, 2000) : undefined;
  const pack = await loadContextPack();

  return (
    <Journey
      article={article21}
      pack={pack}
      initialQuestion={initialQuestion}
    />
  );
}
