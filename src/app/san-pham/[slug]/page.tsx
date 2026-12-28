// EN: Product page. [slug] in the folder name matches any product, for example
// /san-pham/sakai-studio.
// VI: Trang sản phẩm. [slug] trong tên thư mục khớp với mọi sản phẩm, ví dụ
// /san-pham/sakai-studio.
import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductDetail } from "@/components/product-detail";

export const metadata: Metadata = { title: "Sản phẩm" };

export default function Page({ params }: PageProps<"/san-pham/[slug]">) {
  return (
    <Suspense fallback={<p className="page text-muted">Đang tải sản phẩm</p>}>
      <ProductDetail params={params} />
    </Suspense>
  );
}
