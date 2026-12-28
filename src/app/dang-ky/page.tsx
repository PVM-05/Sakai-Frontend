// EN: Registration page.
// VI: Trang đăng ký.
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Đăng ký" };

export default function Page() {
  return <AuthForm mode="register" />;
}
