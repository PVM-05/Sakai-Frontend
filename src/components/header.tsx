// EN: Top navigation. The links depend on whether the visitor is logged in and is an
// administrator.
// VI: Thanh điều hướng trên cùng. Các liên kết thay đổi theo trạng thái đăng nhập và quyền
// quản trị.
"use client";

import Link from "next/link";
import { useAuth } from "./auth";

const link = "inline-flex min-h-11 items-center px-3 text-muted hover:text-ink";

export function Header() {
  const { user } = useAuth();
  return (
    <header className="border-b border-line bg-chrome">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-5 py-2 sm:px-8">
        <Link href="/" className="inline-flex min-h-11 items-center text-lg font-semibold">
          Sakai
        </Link>
        <nav aria-label="Điều hướng chính" className="-mx-3 flex flex-wrap items-center">
          <Link href="/" className={link}>
            Sản phẩm
          </Link>
          {user?.is_admin && (
            <Link href="/quan-tri" className={link}>
              Quản trị
            </Link>
          )}
          {user && (
            <Link href="/tai-khoan" className={link}>
              Tài khoản
            </Link>
          )}
          {user === null && (
            <>
              <Link href="/dang-nhap" className={link}>
                Đăng nhập
              </Link>
              <Link href="/dang-ky" className={link}>
                Đăng ký
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
