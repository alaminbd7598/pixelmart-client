import "server-only";

const base = (process.env.API_URL ?? "http://localhost:5000").replace(/\/+$/, "");

/** Reads public data from Express while a page renders. Returns null when nothing was found. */
export async function serverApi<T>(path: string, revalidate = 0): Promise<T | null> {
  const response = await fetch(`${base}/api/v1${path}`, {
    ...(revalidate ? { next: { revalidate } } : { cache: "no-store" as const }),
    signal: AbortSignal.timeout(20_000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`The API answered ${response.status} for ${path}`);
  return (await response.json()).data as T;
}

/** For home page sections: one that cannot load is left out and the rest still shows. */
export const optional = <T>(path: string, fallback: T): Promise<T> =>
  serverApi<T>(path)
    .then((data) => data ?? fallback)
    .catch((error) => {
      console.error(error);
      return fallback;
    });
