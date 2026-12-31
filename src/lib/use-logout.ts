"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { forgetToken } from "./api";
import { authClient } from "./auth-client";

export function useLogout() {
  const router = useRouter();
  const client = useQueryClient();
  return async () => {
    const { error } = await authClient.signOut();
    if (error) {
      toast.error("Could not log out. Please try again");
      return;
    }
    forgetToken();
    client.clear();
    toast.success("You are logged out");
    router.push("/");
    router.refresh();
  };
}
