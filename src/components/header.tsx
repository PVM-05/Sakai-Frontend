"use client";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "./auth";
import { UserRound } from "lucide-react";
import logo from "@/app/icon.svg";
export function Header() {
  const { user } = useAuth();
  return (
    <header className="border-b border-line">
      <div className="wrap top">
        <Link href="/" className="brand">
          <Image src={logo} alt="" width={39} height={39} />
          Sakai
        </Link>
        <nav aria-label="Điều hướng chính">
          <Link href="/#san-pham">Cửa hàng</Link>
          <Link href="/#huong-dan">Hướng dẫn mua</Link>
          <Link href="/#faq">Hỏi đáp</Link>
        </nav>
        <div className="flex items-center gap-4 sm:gap-6">
          {user?.is_admin && <Link href="/quan-tri">Quản trị</Link>}
          {user ? (
            <Link href="/tai-khoan" className="darkbtn">
              <UserRound size={17} />
              Tài khoản
            </Link>
          ) : (
            <>
              <Link href="/dang-nhap">Đăng nhập</Link>
              <Link href="/dang-ky" className="darkbtn">
                Đăng ký
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
