import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";

/** Google login returns here, and each account continues to its own dashboard. */
export default async function DashboardPage() {
  redirect(`/dashboard/${(await requireUser()).role}`);
}
