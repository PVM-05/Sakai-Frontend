// EN: Account page: user details, logout and feedback.
// VI: Trang tài khoản: thông tin người dùng, đăng xuất và góp ý.
"use client";
import { Orders } from "./orders";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, errorText, formatDate, type Feedback } from "@/lib/api";
import { useLoad } from "@/lib/use-load";
import { RequireUser, useAuth } from "./auth";

// EN: Sends feedback and lists what this user has sent, with its status.
// VI: Gửi góp ý và liệt kê những góp ý người dùng đã gửi kèm trạng thái.
function FeedbackBox() {
  const { data, error: loadError, reload } = useLoad<Feedback[]>("/feedback");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    try {
      await api("/feedback", "POST", Object.fromEntries(new FormData(form)));
      form.reset();
      await reload();
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setBusy(false);
    }
  }

  const shownError = error || loadError;
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-semibold">Góp ý và báo lỗi</h2>
      <form onSubmit={submit} className="panel mt-5">
        <label className="block">
          Nội dung
          <textarea className="field" name="message" rows={4} maxLength={5000} required />
        </label>
        {shownError && (
          <p role="alert" className="mt-3 text-bad">
            {shownError}
          </p>
        )}
        <button className="button button-primary mt-4" disabled={busy}>
          Gửi góp ý
        </button>
      </form>
      {data && data.length > 0 && (
        <ul className="mt-8 border-t border-line">
          {data.map((item) => (
            <li key={item.id} className="border-b border-line py-4">
              <p className="break-words whitespace-pre-line">{item.message}</p>
              <p className="mt-1 text-sm text-muted">
                {formatDate(item.created_at)}, {item.is_resolved ? "đã xử lý" : "đang chờ xử lý"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// EN: Changes the password. The confirmation field is checked here and never sent.
// VI: Đổi mật khẩu. Ô nhập lại chỉ kiểm tra ở đây, không gửi lên máy chủ.
function ChangePasswordBox() {
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("new_password") !== data.get("confirm_password")) {
      setError("Mật khẩu mới nhập lại không khớp");
      setDone(false);
      return;
    }
    setBusy(true);
    setError("");
    setDone(false);
    try {
      await api("/auth/change-password", "POST", {
        current_password: data.get("current_password"),
        new_password: data.get("new_password"),
      });
      form.reset();
      setDone(true);
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-12">
      <h2 className="text-2xl font-semibold">Đổi mật khẩu</h2>
      <p className="mt-2 text-muted">
        Đổi xong, các thiết bị khác sẽ phải đăng nhập lại.
      </p>
      <form onSubmit={submit} className="panel mt-5 space-y-5">
        <label className="block">
          Mật khẩu hiện tại
          <input
            className="field"
            name="current_password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        <label className="block">
          Mật khẩu mới
          <input
            className="field"
            name="new_password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
          />
          <span className="mt-1.5 block text-sm text-muted">Ít nhất 8 ký tự</span>
        </label>
        <label className="block">
          Nhập lại mật khẩu mới
          <input
            className="field"
            name="confirm_password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
          />
        </label>
        {error && (
          <p role="alert" className="text-bad">
            {error}
          </p>
        )}
        {done && <p className="text-good">Đã đổi mật khẩu.</p>}
        <button className="button button-primary" disabled={busy}>
          Đổi mật khẩu
        </button>
      </form>
    </section>
  );
}

export function Account() {
  const { setUser } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");

  // EN: The server clears the cookie first, then the page forgets the user.
  // VI: Máy chủ xóa cookie trước, sau đó trang mới bỏ thông tin người dùng.
  async function logout() {
    try {
      await api("/auth/logout", "POST");
      setUser(null);
      router.push("/");
    } catch (reason) {
      setError(errorText(reason));
    }
  }

  return (
    <RequireUser>
      {(user) => (
        <div className="page max-w-3xl">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-3xl font-semibold break-words">{user.name}</h1>
              <p className="mt-2 break-all text-muted">{user.email}</p>
            </div>
            <button className="button" onClick={logout}>
              Đăng xuất
            </button>
          </div>
          {error && (
            <p role="alert" className="mt-4 text-bad">
              {error}
            </p>
          )}
          <Orders key={"orders"+user.id} />
          <ChangePasswordBox />
          <FeedbackBox key={user.id} />
        </div>
      )}
    </RequireUser>
  );
}
