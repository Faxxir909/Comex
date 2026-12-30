import { LoginForm } from "@/modules/auth/LoginForm";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string }>;
}) {
  return <LoginForm role="DOCENTE" expired={!!(await searchParams).expired} />;
}
