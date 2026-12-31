"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { api, errorText } from "@/lib/api";

/** Express checks the paid order and answers with a link that works for a few minutes. */
export function DownloadButton({ productId, className = "btn btn-primary" }: { productId: string; className?: string }) {
  const client = useQueryClient();
  const download = useMutation({
    mutationFn: () =>
      api<{ url: string; name: string }>(`/orders/downloads/${productId}`, { method: "POST" }),
    onSuccess: ({ url, name }) => {
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      link.rel = "noopener";
      document.body.append(link);
      link.click();
      link.remove();
      toast.success("Your download has started");
      void client.invalidateQueries({ queryKey: ["downloads"] });
      void client.invalidateQueries({ queryKey: ["stats", "buyer"] });
    },
    onError: (error) => toast.error(errorText(error)),
  });
  return (
    <button type="button" className={className} disabled={download.isPending} onClick={() => download.mutate()}>
      <Download className="size-4" />
      {download.isPending ? "Preparing…" : "Download"}
    </button>
  );
}
