import { notFound } from "next/navigation";
import { teacherNavigation } from "@/config/navigation";
import { TeacherRouter } from "@/modules/teachers/TeacherRouter";
export default async function Page({ params }: { params: Promise<{ section: string[] }> }) {
  const section = (await params).section.join("/");
  if (!teacherNavigation.some(([path]) => path === section)) notFound();
  return <TeacherRouter section={section} />;
}
