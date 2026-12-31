"use client";

import { Check, Circle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Field, ImageField, PasswordField } from "@/components/ui/field";
import { forgetToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { passwordProblem, passwordRules } from "@/lib/password";

/** After login: the page the visitor wanted, or the dashboard of their role. */
function useFinish(next: string | null) {
  const router = useRouter();
  return async () => {
    forgetToken();
    if (next) router.replace(next);
    else {
      const { data } = await authClient.getSession();
      router.replace(`/dashboard/${data?.user.role ?? "buyer"}`);
    }
    router.refresh();
  };
}

function GoogleButton({ next, enabled }: { next: string | null; enabled: boolean }) {
  const [busy, setBusy] = useState(false);
  if (!enabled) return null;
  return (
    <>
      <button
        type="button"
        className="btn btn-outline w-full"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const { error } = await authClient.signIn.social({
            provider: "google",
            callbackURL: next ?? "/dashboard",
            errorCallbackURL: "/login",
          });
          if (error) {
            toast.error(error.message ?? "Google login did not start. Please try again");
            setBusy(false);
          }
        }}
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
          <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.5 5.5 0 0 1-2.4 3.600v3h3.900c2.3-2.1 3.5-5.2 3.5-8.800z" />
          <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.900l-3.9-3a7.2 7.2 0 0 1-10.8-3.800H1.300v3.100A12 12 0 0 0 12 24z" />
          <path fill="#FBBC05" d="M5.3 14.300a7.2 7.2 0 0 1 0-4.600V6.600h-4a12 12 0 0 0 0 10.800z" />
          <path fill="#EA4335" d="M12 4.800c1.8 0 3.3.6 4.6 1.800L20 3.200A12 12 0 0 0 1.3 6.600l4 3.100A7.2 7.2 0 0 1 12 4.800z" />
        </svg>
        Continue with Google
      </button>
      <div className="divider my-6 text-sm">or use your email</div>
    </>
  );
}

const withNext = (path: string, next: string | null) =>
  next ? `${path}?next=${encodeURIComponent(next)}` : path;

export function LoginForm({
  next,
  google,
  problem,
}: {
  next: string | null;
  google: boolean;
  problem?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(problem);
  const finish = useFinish(next);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(undefined);
    const { error: failed } = await authClient.signIn.email({
      email: String(form.get("email")).trim(),
      password: String(form.get("password")),
    });
    if (failed) {
      setBusy(false);
      const message = failed.message ?? "Could not log in. Please try again";
      setError(message);
      toast.error(message);
      return;
    }
    toast.success("Welcome back");
    await finish();
  }

  return (
    <>
      <GoogleButton next={next} enabled={google} />
      <form onSubmit={submit} className="space-y-5">
        {error && (
          <p role="alert" className="rounded-field bg-error/10 px-4 py-3 font-medium text-error">
            {error}
          </p>
        )}
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <PasswordField label="Password" name="password" autoComplete="current-password" required />
        <button className="btn btn-accent w-full" disabled={busy}>
          {busy ? "Logging in…" : "Login"}
        </button>
      </form>
      <p className="mt-6">
        New to PixelMart?{" "}
        <Link href={withNext("/register", next)} className="link font-semibold text-primary">
          Create an account
        </Link>
      </p>
    </>
  );
}

export function RegisterForm({ next, google }: { next: string | null; google: boolean }) {
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [password, setPassword] = useState("");
  const [image, setImage] = useState("");
  const finish = useFinish(next);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    const email = String(form.get("email")).trim();
    const problems: Record<string, string> = {};
    if (name.length < 2) problems.name = "Enter your name";
    if (!/^\S+@\S+\.\S+$/.test(email)) problems.email = "Enter a valid email address";
    if (!/^https:\/\/\S+$/.test(image)) {
      problems.image = "Add a photo: paste an https:// link or upload one";
    }
    const weak = passwordProblem(password);
    if (weak) problems.password = weak;
    setErrors(problems);
    if (Object.keys(problems).length) {
      toast.error(Object.values(problems)[0]);
      return;
    }
    setBusy(true);
    const { error } = await authClient.signUp.email({ name, email, password, image });
    if (error) {
      setBusy(false);
      toast.error(error.message ?? "Could not create your account. Please try again");
      return;
    }
    toast.success("Your account is ready. Welcome to PixelMart");
    await finish();
  }

  return (
    <>
      <GoogleButton next={next} enabled={google} />
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Field label="Name" name="name" autoComplete="name" error={errors.name} required />
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          error={errors.email}
          required
        />
        <ImageField
          label="Profile photo"
          name="image"
          value={image}
          onChange={setImage}
          error={errors.image}
          hint="Paste an image link or upload a picture"
          round
        />
        <div>
          <PasswordField
            label="Password"
            name="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
            required
          />
          <ul className="mt-3 space-y-1 text-sm">
            {passwordRules.map((rule) => {
              const passed = rule.test(password);
              return (
                <li key={rule.label} className={`flex items-center gap-2 ${passed ? "font-medium text-success" : "muted"}`}>
                  {passed ? <Check className="size-4" /> : <Circle className="size-4" />}
                  {rule.label}
                </li>
              );
            })}
          </ul>
        </div>
        <button className="btn btn-accent w-full" disabled={busy}>
          {busy ? "Creating your account…" : "Create account"}
        </button>
      </form>
      <p className="mt-6">
        Already have an account?{" "}
        <Link href={withNext("/login", next)} className="link font-semibold text-primary">
          Login
        </Link>
      </p>
    </>
  );
}
