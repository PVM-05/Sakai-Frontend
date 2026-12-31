// EN: Product page. [slug] in the folder name matches any product, for example
// /san-pham/sakai-studio.
// VI: Trang sản phẩm. [slug] trong tên thư mục khớp với mọi sản phẩm, ví dụ
// /san-pham/sakai-studio.
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { Suspense } from "react";
import { ProductDetail } from "@/components/product-detail";
import { ProductSkeleton } from "@/components/skeleton";
import type { Product } from "@/lib/api";

const backendUrl = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";

async function loadProduct(slug: string): Promise<Product> {
  "use cache";
  cacheLife("minutes");
  const response = await fetch(
    `${backendUrl}/api/products/${encodeURIComponent(slug)}`,
    { signal: AbortSignal.timeout(3000) },
  );
  if (!response.ok) throw new Error(`Backend trả về ${response.status}`);
  return response.json();
}

// EN: Puts the product name in the tab and in link previews. The page itself still loads its
// data in the browser, so a slow backend only costs the name.
// VI: Đưa tên sản phẩm lên thẻ trình duyệt và bản xem trước khi chia sẻ liên kết. Trang vẫn
// tự tải dữ liệu, nên backend chậm chỉ làm mất phần tên.
export async function generateMetadata({
  params,
}: PageProps<"/san-pham/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { name, summary } = await loadProduct(slug);
    return {
      title: name,
      description: summary,
      openGraph: { title: name, description: summary },
    };
  } catch {
    return { title: "Sản phẩm" };
  }
}

export default function Page({ params }: PageProps<"/san-pham/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}
