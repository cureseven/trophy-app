import { LoginForm } from "@/components/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="flex-1 flex items-center justify-center p-4">
      <LoginForm justRegistered={params.registered === "1"} />
    </main>
  );
}
