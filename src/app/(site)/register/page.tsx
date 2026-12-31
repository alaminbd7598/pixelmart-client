import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/forms";
import { googleEnabled } from "@/lib/auth";
import { safeNext } from "@/lib/format";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const query = await searchParams;
  const next = safeNext(typeof query.next === "string" ? query.next : null);
  const session = await getSession();
  if (session) redirect(next ?? `/dashboard/${session.user.role}`);
  return (
    <AuthShell
      title="Create your account"
      text="Every account starts as a Buyer. You can apply to become a Seller at any time."
    >
      <RegisterForm next={next} google={googleEnabled} />
    </AuthShell>
  );
}
