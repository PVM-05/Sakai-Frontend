// EN: Frame shared by every page: font, login state, header and footer.
// VI: Khung chung của mọi trang: phông chữ, trạng thái đăng nhập, đầu trang và chân trang.
import type { Metadata } from "next";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/gelasio/700.css";
import "@fontsource/gelasio/700-italic.css";
import { AuthProvider } from "@/components/auth";
import Link from "next/link";
import { Header } from "@/components/header";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Sakai Store | Skill AI & Tool", template: "%s | Sakai" },
  description: "Skill AI và công cụ sáng tạo của Sakai.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <AuthProvider>
          <a className="skip button" href="#noi-dung">
            Đến nội dung chính
          </a>
          <Header />
          <main id="noi-dung" tabIndex={-1} className="flex-1 outline-none">{children}</main>
          <footer className="border-t border-line">
            <div className="wrap foot">
              <p>Sakai, skill AI và công cụ cho người sáng tạo.</p>
              <nav aria-label="Chân trang">
                <Link href="/#san-pham">Cửa hàng</Link>
                <Link href="/#huong-dan">Hướng dẫn mua</Link>
                <Link href="/#faq">Hỏi đáp</Link>
              </nav>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
