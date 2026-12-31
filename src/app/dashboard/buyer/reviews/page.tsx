import type { Metadata } from "next";
import { MyReviews } from "@/components/dashboard/buyer";

export const metadata: Metadata = { title: "My Reviews" };

export default function Page() {
  return <MyReviews />;
}
