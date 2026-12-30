import { RecoveryPage } from "@/modules/auth/RecoveryPage";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; token?: string }>;
}) {
  const query = await searchParams;
  return <RecoveryPage mode="reset" email={query.email} expired={query.token !== "demo-valid"} />;
}
