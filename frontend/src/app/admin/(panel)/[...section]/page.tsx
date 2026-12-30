import { notFound } from "next/navigation";
import { adminNavigation } from "@/config/navigation";
import { AdminRouter } from "@/modules/admin/AdminRouter";
export default async function Page({ params }: { params: Promise<{ section: string[] }> }) {
  const section = (await params).section.join("/");
  if (!adminNavigation.some(([path]) => path === section)) notFound();
  return <AdminRouter section={section} />;
}
