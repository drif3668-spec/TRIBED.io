import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/lib/auth";

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "admin" ? "/admin" : "/dashboard");

  const { next } = await searchParams;

  return (
    <main className="section-shell grid min-h-screen place-items-center py-20">
      <LoginForm nextPath={next} />
    </main>
  );
}
