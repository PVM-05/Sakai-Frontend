"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Menu, UserRound, X } from "lucide-react";
import logo from "@/app/icon.svg";
import { useAuth } from "./auth";

const links = [
  ["san-pham", "Cửa hàng"],
  ["huong-dan", "Hướng dẫn mua"],
  ["faq", "Hỏi đáp"],
] as const;

function NavLinks({
  active,
  onOpen,
}: {
  active?: string;
  onOpen?: (id: string) => void;
}) {
  return links.map(([id, name]) => (
    <Link
      key={id}
      href={`/#${id}`}
      aria-current={active === id ? "true" : undefined}
      onClick={() => onOpen?.(id)}
    >
      {name}
    </Link>
  ));
}

// EN: Marks the section on screen, or the store on a product page. The last two sections can
// be visible together at the end of the page, so the one just clicked wins.
// VI: Đánh dấu mục đang trên màn hình, hoặc Cửa hàng khi ở trang sản phẩm. Hai mục cuối có
// thể cùng hiện ở cuối trang, nên ưu tiên mục vừa bấm.
function ActiveLinks({ onOpen }: { onOpen?: () => void }) {
  const pathname = usePathname();
  const [section, setSection] = useState("");
  useEffect(() => {
    if (pathname !== "/") return;
    function update() {
      const shown = links
        .map(([id]) => id as string)
        .filter((id) => {
          const box = document.getElementById(id)?.getBoundingClientRect();
          return (
            box && box.top < innerHeight * 0.7 && box.bottom > innerHeight * 0.3
          );
        });
      const clicked = location.hash.slice(1);
      setSection(shown.includes(clicked) ? clicked : (shown.at(-1) ?? ""));
    }
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, [pathname]);
  const active = pathname.startsWith("/san-pham/")
    ? "san-pham"
    : pathname === "/"
      ? section
      : "";
  return (
    <NavLinks
      active={active}
      onOpen={(id) => {
        setSection(id);
        onOpen?.();
      }}
    />
  );
}

export function Header() {
  const { user, error } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const guest = !user && (user === null || Boolean(error));
  const nav = (
    // EN: The address of a product page is only known when it is requested.
    // VI: Địa chỉ trang sản phẩm chỉ biết được khi có người mở.
    <Suspense fallback={<NavLinks onOpen={close} />}>
      <ActiveLinks onOpen={close} />
    </Suspense>
  );
  return (
    <header
      className="site-header border-b border-line"
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
      }}
    >
      <div className="wrap top">
        <Link href="/" className="brand" onClick={close}>
          <Image src={logo} alt="" width={39} height={39} />
          Sakai
        </Link>
        <nav className="desktop" aria-label="Điều hướng chính">
          {nav}
        </nav>
        <div className="account">
          {user?.is_admin && (
            <Link className="desktop" href="/quan-tri">
              Quản trị
            </Link>
          )}
          {user && (
            <Link href="/tai-khoan" className="darkbtn" onClick={close}>
              <UserRound size={17} />
              Tài khoản
            </Link>
          )}
          {guest && (
            <>
              <Link className="desktop" href="/dang-nhap">
                Đăng nhập
              </Link>
              <Link href="/dang-ky" className="darkbtn" onClick={close}>
                Đăng ký
              </Link>
            </>
          )}
          <button
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? "Đóng menu" : "Mở menu"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu" className="wrap menu" aria-label="Menu">
          {nav}
          {user?.is_admin && (
            <Link href="/quan-tri" onClick={close}>
              Quản trị
            </Link>
          )}
          {guest && (
            <Link href="/dang-nhap" onClick={close}>
              Đăng nhập
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
