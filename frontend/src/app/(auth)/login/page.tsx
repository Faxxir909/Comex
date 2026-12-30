import { LoginForm } from "@/modules/auth/LoginForm";
export const metadata = { title: "Acceso del alumno" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string }>;
}) {
  return <LoginForm role="ALUMNO" expired={!!(await searchParams).expired} />;
}
