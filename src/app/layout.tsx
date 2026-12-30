// EN: Frame shared by every page: font, login state, header and footer.
// VI: Khung chung của mọi trang: phông chữ, trạng thái đăng nhập, đầu trang và chân trang.
import type { Metadata } from "next";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import { AuthProvider } from "@/components/auth";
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
          <Header />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-line px-5 py-6 text-center text-sm text-muted">
            Sakai
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
