// EN: Login page.
// VI: Trang đăng nhập.
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function Page() {
  return <AuthForm mode="login" />;
}
