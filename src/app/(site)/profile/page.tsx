import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";

/** One address for everyone. Each role edits its profile inside its own dashboard. */
export default async function ProfilePage() {
  const user = await requireUser();
  redirect(`/dashboard/${user.role}/profile`);
}
