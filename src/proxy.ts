import { type NextRequest, NextResponse } from "next/server";

/** Passes the requested path to layouts, so login can send people back to where they were. */
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set("x-path", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!api|_next|demo|icon.svg|.*\\..*).*)"],
};
