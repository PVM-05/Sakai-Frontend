// EN: Registration page.
// VI: Trang đăng ký.
import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Đăng ký" };

export default function Page() {
  return (
    // EN: Where to go after login is in the address, known only when the page is opened.
    // VI: Nơi quay lại sau khi đăng nhập nằm trong địa chỉ, chỉ biết khi trang được mở.
    <Suspense>
      <AuthForm mode="register" />
    </Suspense>
  );
}
