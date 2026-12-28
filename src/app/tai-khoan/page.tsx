// EN: Account page. The content is in components/account.tsx.
// VI: Trang tài khoản. Nội dung nằm trong components/account.tsx.
import type { Metadata } from "next";
import { Account } from "@/components/account";

export const metadata: Metadata = { title: "Tài khoản" };

export default function Page() {
  return <Account />;
}
