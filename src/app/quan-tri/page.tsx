// EN: Administration page. The content is in components/admin.tsx.
// VI: Trang quản trị. Nội dung nằm trong components/admin.tsx.
import type { Metadata } from "next";
import { Admin } from "@/components/admin";

export const metadata: Metadata = { title: "Quản trị" };

export default function Page() {
  return <Admin />;
}
