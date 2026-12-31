"use client";

import "./globals.css";
import { ErrorView } from "@/components/ui/error-view";

export default function GlobalError(props: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en" data-theme="pixelmart">
      <body>
        <ErrorView {...props} />
      </body>
    </html>
  );
}
