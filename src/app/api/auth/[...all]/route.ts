import { toNextJsHandler } from "better-auth/next-js";
import { auth, databaseReady } from "@/lib/auth";

const handler = toNextJsHandler(auth);

export async function GET(request: Request) {
  await databaseReady();
  return handler.GET(request);
}

export async function POST(request: Request) {
  await databaseReady();
  return handler.POST(request);
}
