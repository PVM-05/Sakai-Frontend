// EN: One form for both login and registration, because they differ only in the name field and
// the password rules.
// VI: Một biểu mẫu cho cả đăng nhập và đăng ký, vì hai bên chỉ khác ô tên và quy tắc mật khẩu.
"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, errorText, type User } from "@/lib/api";
import { Art } from "./art";
import { useAuth } from "./auth";
import { PasswordField } from "./password-field";

// EN: Only addresses inside this website are accepted, so a crafted link cannot send people
// elsewhere after login.
// VI: Chỉ nhận địa chỉ trong website này, để liên kết giả không đưa người dùng sang trang khác.
function safePath(path: string | null) {
  return path && /^\/(?![/\\])[^\s\\]*$/.test(path) ? path : "/tai-khoan";
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const register = mode === "register";
  const title = register ? "Đăng ký" : "Đăng nhập";
  const { user, setUser } = useAuth();
  const router = useRouter();
  const search = useSearchParams();
  const next = safePath(search.get("tiep"));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // EN: Anyone already logged in goes straight on. Going back does not reopen this form.
  // VI: Ai đã đăng nhập thì đi tiếp luôn. Bấm quay lại không mở lại biểu mẫu này.
  useEffect(() => {
    if (user) router.replace(next);
  }, [user, next, router]);

  // EN: Sends the form and clears the password from the page.
  // VI: Gửi biểu mẫu và xóa mật khẩu khỏi trang.
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    try {
      const user = await api<User>(`/auth/${mode}`, "POST", Object.fromEntries(new FormData(form)));
      form.reset();
      setUser(user);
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
        {next.startsWith("/san-pham/") && (
          <p className="mt-3 text-muted">
            Xong bước này, bạn sẽ quay lại trang sản phẩm để đặt mua.
          </p>
        )}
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
          <PasswordField
            label="Mật khẩu"
            name="password"
            autoComplete={register ? "new-password" : "current-password"}
            minLength={register ? 8 : undefined}
            maxLength={128}
            hint={register ? "Ít nhất 8 ký tự" : undefined}
          />
          {error && (
            <p role="alert" className="text-bad">
              {error}
            </p>
          )}
          <button className="button button-primary w-full" disabled={busy}>
            {busy ? "Đang gửi…" : title}
          </button>
        </form>
        <p className="mt-6 text-muted">
          {register ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
          <Link className="text-accent underline" href={(register ? "/dang-nhap" : "/dang-ky") + (search.size ? "?" + search : "")}>
            {register ? "Đăng nhập" : "Đăng ký"}
          </Link>
        </p>
      </div>
    </div>
  );
}
