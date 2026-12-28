import type { Metadata } from "next";
import { Account } from "@/components/account";

export const metadata: Metadata = { title: "Tài khoản" };

export default function Page() {
  return <Account />;
}
