// EN: Product list on the home page.
// VI: Danh sách sản phẩm ở trang chủ.
"use client";

import Image from "next/image";
import Link from "next/link";
import { type Product } from "@/lib/api";
import { useLoad } from "@/lib/use-load";

// EN: Handles four states: error, loading, empty and loaded. The first image loads at once,
// the others when scrolled to.
// VI: Xử lý bốn trạng thái: lỗi, đang tải, trống và có dữ liệu. Ảnh đầu tải ngay, các ảnh sau
// tải khi cuộn tới.
export function ProductList() {
  const { data, error } = useLoad<Product[]>("/products");
  if (error) {
    return (
      <p role="alert" className="text-bad">
        {error}
      </p>
    );
  }
  if (!data) return <p className="text-muted">Đang tải danh sách sản phẩm</p>;
  if (data.length === 0) return <p className="text-muted">Chưa có sản phẩm nào.</p>;
  return (
    <ul className="space-y-16">
      {data.map((product, index) => (
        <li key={product.id} className="grid items-center gap-8 lg:grid-cols-[1fr_2fr]">
          <div className="min-w-0">
            <h2 className="text-2xl font-semibold break-words">{product.name}</h2>
            <p className="mt-3 text-muted">{product.summary}</p>
            <Link
              href={`/san-pham/${product.slug}`}
              className={`button mt-6 ${index === 0 ? "button-primary" : ""}`}
            >
              Xem {product.name}
            </Link>
          </div>
          {product.image_path && (
            <Image
              src={product.image_path}
              alt={`Màn hình ${product.name}`}
              width={1600}
              height={851}
              loading={index === 0 ? "eager" : "lazy"}
              sizes="(max-width: 1024px) 100vw, 720px"
              className="h-auto w-full rounded-lg border border-line"
            />
          )}
        </li>
      ))}
    </ul>
  );
}
