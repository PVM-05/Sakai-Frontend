// EN: Frame shared by every page: font, login state, header and footer.
// VI: Khung chung của mọi trang: phông chữ, trạng thái đăng nhập, đầu trang và chân trang.
import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { AuthProvider } from "@/components/auth";
import { Header } from "@/components/header";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: { default: "Sakai", template: "%s | Sakai" },
  description: "Phần mềm do Sakai phát triển.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${beVietnam.variable} h-full antialiased`}>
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
