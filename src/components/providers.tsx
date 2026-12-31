"use client";

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { useState } from "react";
import { Toaster, toast } from "sonner";
import { ApiError } from "@/lib/api";
import { loginUrl } from "@/lib/format";

/** An expired session anywhere sends the user to login once, and back again afterwards. */
function onError(error: unknown) {
  if (!(error instanceof ApiError)) return;
  if (error.status === 401) {
    toast.error(error.message, { id: "session" });
    window.location.assign(loginUrl(window.location.pathname + window.location.search));
  } else if (error.code === "ACCOUNT_BLOCKED") {
    window.location.assign("/unauthorized?reason=blocked");
  }
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({ onError }),
        mutationCache: new MutationCache({ onError }),
        defaultOptions: {
          queries: {
            staleTime: 15_000,
            retry: (count, error) =>
              count < 2 && !(error instanceof ApiError && error.status >= 400 && error.status < 500),
          },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
      <Toaster position="top-center" richColors closeButton />
    </QueryClientProvider>
  );
}
