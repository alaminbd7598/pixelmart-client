import { DashboardShell } from "@/components/dashboard/shell";
import { requireUser } from "@/lib/session";

export default async function BuyerLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("buyer");
  return (
    <DashboardShell role="buyer" user={{ name: user.name, email: user.email, image: user.image }}>
      {children}
    </DashboardShell>
  );
}
