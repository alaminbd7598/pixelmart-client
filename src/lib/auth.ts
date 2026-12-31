import "server-only";
import { APIError, betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { passwordProblem } from "./password";

const globalForMongo = globalThis as unknown as { mongo?: MongoClient };
const client = (globalForMongo.mongo ??= new MongoClient(
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017",
  { maxPoolSize: 5, maxIdleTimeMS: 60_000, socketTimeoutMS: 15_000, serverSelectionTimeoutMS: 8000 },
));
const db = client.db(process.env.DB_NAME || "pixelmart");

// Vercel provides the production domain, so BETTER_AUTH_URL is only needed for another domain.
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const baseURL = (
  process.env.BETTER_AUTH_URL || (vercelDomain ? `https://${vercelDomain}` : "http://localhost:3000")
).replace(/\/+$/, "");
const googleId = process.env.GOOGLE_CLIENT_ID;
const googleSecret = process.env.GOOGLE_CLIENT_SECRET;

/**
 * Run before anything that reads the session. When a first connection fails (a sleeping
 * function can wake up in the middle of it), the driver keeps the closed connection and every
 * later query fails. connect() returns at once when connected and opens a new one otherwise.
 */
export async function databaseReady() {
  for (let attempt = 1; ; attempt++) {
    try {
      await client.connect();
      return;
    } catch (error) {
      if (attempt === 3) throw error;
    }
  }
}

export const googleEnabled = Boolean(googleId && googleSecret);

export const auth = betterAuth({
  appName: "PixelMart",
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { transaction: false }),
  emailAndPassword: { enabled: true, minPasswordLength: 6, autoSignIn: true },
  socialProviders: googleEnabled
    ? { google: { clientId: googleId!, clientSecret: googleSecret!, prompt: "select_account" } }
    : {},
  user: {
    modelName: "users",
    additionalFields: {
      // input: false means that nobody can send these fields when registering or updating.
      role: { type: "string", required: true, defaultValue: "buyer", input: false },
      status: { type: "string", required: true, defaultValue: "active", input: false },
    },
  },
  session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const problem = passwordProblem(String(ctx.body?.password ?? ""));
      if (problem) throw new APIError("BAD_REQUEST", { message: problem });
    }),
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session, ctx) => {
          const user = await ctx?.context.internalAdapter.findUserById(session.userId);
          if ((user as { status?: string } | null)?.status === "blocked") {
            throw new APIError("FORBIDDEN", {
              message: "Your account is blocked. Contact support for help",
            });
          }
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "15m",
        definePayload: ({ user }) => ({ email: user.email, role: user.role }),
      },
    }),
  ],
});

export type Session = typeof auth.$Infer.Session;
