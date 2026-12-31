import { DashboardShell } from "@/components/dashboard/shell";
import { requireUser } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("admin");
  return (
    <DashboardShell role="admin" user={{ name: user.name, email: user.email, image: user.image }}>
      {children}
    </DashboardShell>
  );
}
