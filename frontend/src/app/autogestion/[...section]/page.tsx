import { notFound } from "next/navigation";
import { studentNavigation } from "@/config/navigation";
import { StudentRouter } from "@/modules/student/StudentRouter";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ section: string[] }>;
  searchParams: Promise<{ curso?: string }>;
}) {
  const section = (await params).section.join("/");
  if (!studentNavigation.some(([path]) => path === section)) notFound();
  return <StudentRouter section={section} initialCourse={(await searchParams).curso ?? ""} />;
}
