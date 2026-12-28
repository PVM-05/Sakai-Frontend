import type { Metadata } from "next";
import { Admin } from "@/components/admin";

export const metadata: Metadata = { title: "Quản trị" };

export default function Page() {
  return <Admin />;
}
