"use client";

import { authClient } from "./auth-client";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}

let cached: { token: string; expires: number } | null = null;

export const forgetToken = () => {
  cached = null;
};

/** A short-lived JWT for the Express API. It stays in memory and is renewed before it expires. */
async function getToken(): Promise<string | null> {
  if (cached && cached.expires > Date.now() + 60_000) return cached.token;
  const { data } = await authClient.token();
  if (!data?.token) return (cached = null);
  const payload = JSON.parse(atob(data.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
  cached = { token: data.token, expires: payload.exp * 1000 };
  return data.token;
}

interface Options {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Public routes work without a login. */
  open?: boolean;
}

export async function api<T>(path: string, { method = "GET", body, open }: Options = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (!open) {
    const token = await getToken().catch(() => null);
    if (!token) throw expired();
    headers.Authorization = `Bearer ${token}`;
  }
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(`/api/v1${path}`, {
      method,
      headers,
      body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection and try again", 0);
  }
  const json = await response.json().catch(() => null);
  if (response.ok && json) return json.data as T;
  if (response.status === 401) {
    forgetToken();
    throw expired();
  }
  throw new ApiError(
    json?.message ?? "Something went wrong. Please try again",
    response.status,
    json?.code,
    json?.fields,
  );
}

const expired = () => new ApiError("Your session has expired. Please log in again", 401, "SESSION");

export const errorText = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong. Please try again";

export function toQuery(params: Record<string, string | number | null | undefined>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== "" && value !== null && value !== undefined) query.set(key, String(value));
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}
