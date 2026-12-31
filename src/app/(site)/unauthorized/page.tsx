import type { Metadata } from "next";
import Link from "next/link";
import { Empty } from "@/components/ui/misc";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "No access" };

export default async function UnauthorizedPage({ searchParams }: PageProps<"/unauthorized">) {
  const blocked = (await searchParams).reason === "blocked";
  const session = await getSession();
  return (
    <div className="shell section">
      <h1 className="sr-only">No access</h1>
      <Empty
        title={blocked ? "Your account is blocked" : "Your account cannot open this page"}
        text={
          blocked
            ? "An Admin blocked this account, so buying, selling and dashboards are turned off. Contact support if you think this is a mistake."
            : "This page belongs to another role. Your own dashboard has everything your account can use."
        }
      >
        {!blocked && session && (
          <Link href={`/dashboard/${session.user.role}`} className="btn btn-primary">
            Go to my dashboard
          </Link>
        )}
        <Link href={blocked ? "/contact" : "/"} className="btn btn-outline">
          {blocked ? "Contact support" : "Back to Home"}
        </Link>
      </Empty>
    </div>
  );
}
