// EN: Login state shared by the whole website through React Context.
// VI: Trạng thái đăng nhập dùng chung cho cả website qua React Context.
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { api, ApiError, errorText, type User } from "@/lib/api";

type Auth = {
  // EN: undefined while checking, null when not logged in.
  /** undefined khi đang kiểm tra, null khi chưa đăng nhập */
  user: User | null | undefined;
  error: string;
  setUser: (user: User | null) => void;
};

const AuthContext = createContext<Auth | null>(null);

// EN: Asks the backend once who is logged in. The cookie is HttpOnly, so JavaScript cannot
// read it directly.
// VI: Hỏi backend một lần xem ai đang đăng nhập. Cookie là HttpOnly nên JavaScript không đọc
// trực tiếp được.
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>();
  const [error, setError] = useState("");

  useEffect(() => {
    api<User>("/auth/me")
      .then(setUser)
      .catch((reason) => {
        if (reason instanceof ApiError && reason.status === 401) setUser(null);
        else setError(errorText(reason));
      });
  }, []);

  return <AuthContext value={{ user, error, setUser }}>{children}</AuthContext>;
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth cần nằm trong AuthProvider");
  return auth;
}

// EN: Only decides what to display. The real permission check happens in the backend on every
// request.
/** Chỉ để hiển thị đúng trang. Quyền thật do backend kiểm tra ở từng yêu cầu. */
export function RequireUser({
  admin = false,
  children,
}: {
  admin?: boolean;
  children: (user: User) => React.ReactNode;
}) {
  const { user, error } = useAuth();
  const pathname = usePathname();
  if (user === undefined) {
    return <p className="page text-muted">{error || "Đang kiểm tra tài khoản"}</p>;
  }
  if (user === null) {
    return (
      <div className="page">
        <h1 className="text-3xl font-semibold">Bạn cần đăng nhập</h1>
        <Link className="button button-primary mt-6" href={"/dang-nhap?tiep=" + pathname}>
          Đăng nhập
        </Link>
      </div>
    );
  }
  if (admin && !user.is_admin) {
    return <p className="page">Tài khoản này không có quyền quản trị.</p>;
  }
  return children(user);
}
