import { DashboardShell } from "@/components/dashboard/shell";
import { requireUser } from "@/lib/session";

export default async function SellerLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("seller");
  return (
    <DashboardShell role="seller" user={{ name: user.name, email: user.email, image: user.image }}>
      {children}
    </DashboardShell>
  );
}
