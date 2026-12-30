// EN: One form for both login and registration, because they differ only in the name field and
// the password rules.
// VI: Một biểu mẫu cho cả đăng nhập và đăng ký, vì hai bên chỉ khác ô tên và quy tắc mật khẩu.
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, errorText, type User } from "@/lib/api";
import { Art } from "./art";
import { useAuth } from "./auth";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const register = mode === "register";
  const title = register ? "Đăng ký" : "Đăng nhập";
  const { setUser } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // EN: Sends the form, clears the password from the page, then opens the account page.
  // VI: Gửi biểu mẫu, xóa mật khẩu khỏi trang rồi mở trang tài khoản.
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    try {
      const user = await api<User>(`/auth/${mode}`, "POST", Object.fromEntries(new FormData(form)));
      form.reset();
      setUser(user);
      const slug = sessionStorage.getItem("purchase");
      sessionStorage.removeItem("purchase");
      router.push(slug ? "/san-pham/" + encodeURIComponent(slug) : "/tai-khoan");
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page auth">
      <Art id={register ? 3 : 1} className="auth-art" />
      <div className="auth-form">
        <h1 className="text-3xl font-semibold">{title}</h1>
        <form method="post" onSubmit={submit} className="mt-8 space-y-5">
          {register && (
            <label className="block">
              Tên của bạn
              <input className="field" name="name" autoComplete="name" required maxLength={100} />
            </label>
          )}
          <label className="block">
            Email
            <input className="field" name="email" type="email" autoComplete="email" required />
          </label>
          <label className="block">
            Mật khẩu
            <input
              className="field"
              name="password"
              type="password"
              autoComplete={register ? "new-password" : "current-password"}
              minLength={register ? 8 : undefined}
              maxLength={128}
              required
            />
            {register && <span className="mt-1.5 block text-sm text-muted">Ít nhất 8 ký tự</span>}
          </label>
          {error && (
            <p role="alert" className="text-bad">
              {error}
            </p>
          )}
          <button className="button button-primary w-full" disabled={busy}>
            {title}
          </button>
        </form>
        <p className="mt-6 text-muted">
          {register ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
          <Link className="text-accent underline" href={register ? "/dang-nhap" : "/dang-ky"}>
            {register ? "Đăng nhập" : "Đăng ký"}
          </Link>
        </p>
      </div>
    </div>
  );
}
