import "server-only";
import { getSessionCookie } from "better-auth/cookies";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth, databaseReady } from "./auth";
import { loginUrl } from "./format";
import type { Role } from "./types";

export const getSession = cache(async () => {
  // headers() comes first: it tells Next.js during the build that this page is not static.
  const requestHeaders = await headers();
  // Guests have no session cookie, so their pages do not wait for the database.
  if (!getSessionCookie(requestHeaders)) return null;
  await databaseReady();
  return auth.api.getSession({ headers: requestHeaders });
});

/**
 * Used by every private page. The session is read on the server before anything renders,
 * so reloading a private page keeps a signed-in user where they are.
 */
export async function requireUser(role?: Role) {
  const session = await getSession();
  const path = (await headers()).get("x-path") ?? "/";
  if (!session) redirect(loginUrl(path));
  if (role && session.user.role !== role) redirect("/unauthorized");
  return session.user;
}
