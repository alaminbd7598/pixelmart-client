"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Empty } from "./misc";

export function ErrorView({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="shell section">
      <Empty
        title="This page did not load"
        text="Something went wrong while getting the data. It is usually back in a moment, so please try again."
      >
        <button type="button" className="btn btn-accent" onClick={() => retry()}>
          Try again
        </button>
        <Link href="/" className="btn btn-outline">
          Back to Home
        </Link>
      </Empty>
      {error.digest && <p className="muted mt-4 text-center text-sm">Error code: {error.digest}</p>}
    </div>
  );
}
