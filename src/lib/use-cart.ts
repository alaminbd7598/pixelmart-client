"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { api, errorText } from "./api";
import { useSession } from "./auth-client";
import type { ProductCardData } from "./types";

const labels = {
  cart: { added: "Added to your cart", removed: "Removed from your cart" },
  wishlist: { added: "Saved to your wishlist", removed: "Removed from your wishlist" },
};

/** The buyer's cart or wishlist. Both live on the server, so they follow the account. */
export function useSavedList(list: "cart" | "wishlist") {
  const { data: session } = useSession();
  const client = useQueryClient();
  const isBuyer = session?.user.role === "buyer";
  const key = [list, session?.user.id];
  const query = useQuery({
    queryKey: key,
    queryFn: () => api<ProductCardData[]>(`/me/${list}`),
    enabled: isBuyer,
  });
  const change = useMutation({
    mutationFn: ({ id, add }: { id: string; add: boolean }) =>
      api<ProductCardData[]>(`/me/${list}/${id}`, { method: add ? "POST" : "DELETE" }),
    onSuccess: (items, { add }) => {
      client.setQueryData(key, items);
      toast.success(add ? labels[list].added : labels[list].removed);
    },
    onError: (error) => toast.error(errorText(error)),
  });
  return { items: query.data ?? [], query, change, isBuyer };
}

/* Compare list: up to three products, kept in this browser. */
const COMPARE_KEY = "pixelmart-compare";
const listeners = new Set<() => void>();
const none: string[] = [];
let snapshot: { raw: string | null; ids: string[] } = { raw: null, ids: none };

function readCompare() {
  const raw = localStorage.getItem(COMPARE_KEY);
  if (raw !== snapshot.raw) {
    let ids = none;
    try {
      const value = JSON.parse(raw ?? "[]");
      if (Array.isArray(value)) ids = value.filter((id) => typeof id === "string").slice(0, 3);
    } catch {
      // A damaged value counts as an empty list.
    }
    snapshot = { raw, ids };
  }
  return snapshot.ids;
}

export function useCompare() {
  const ids = useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      window.addEventListener("storage", notify);
      return () => {
        listeners.delete(notify);
        window.removeEventListener("storage", notify);
      };
    },
    readCompare,
    () => none,
  );
  const save = (next: string[]) => {
    localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
    listeners.forEach((notify) => notify());
  };
  return {
    ids,
    toggle(id: string) {
      if (ids.includes(id)) return save(ids.filter((item) => item !== id));
      if (ids.length >= 3) {
        toast.error("You can compare up to three products. Remove one first");
        return;
      }
      save([...ids, id]);
      toast.success("Added to compare");
    },
    clear: () => save([]),
  };
}
