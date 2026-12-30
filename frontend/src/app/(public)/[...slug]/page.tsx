import { notFound } from "next/navigation";
import { PublicPage } from "@/modules/public/PublicPage";
import { publicPages } from "@/modules/public/public.data";
export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  return { title: publicPages[slug.join("/")]?.title ?? "Página no encontrada" };
}
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ codigo?: string }>;
}) {
  const key = (await params).slug.join("/");
  if (!publicPages[key]) notFound();
  return <PublicPage pageKey={key} initialCode={(await searchParams).codigo ?? ""} />;
}
