import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/forms";
import { googleEnabled } from "@/lib/auth";
import { safeNext } from "@/lib/format";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const query = await searchParams;
  const next = safeNext(typeof query.next === "string" ? query.next : null);
  const session = await getSession();
  if (session) redirect(next ?? `/dashboard/${session.user.role}`);
  return (
    <AuthShell
      title="Login"
      text="Pick up where you left off: your cart, purchases and downloads are waiting."
    >
      <LoginForm
        next={next}
        google={googleEnabled}
        problem={
          query.error === "account_not_linked"
            ? "This email already has a PixelMart password. Log in with that email and password instead."
            : query.error
              ? "Google login did not work. The account may be blocked, or the login was cancelled."
              : undefined
        }
      />
    </AuthShell>
  );
}
