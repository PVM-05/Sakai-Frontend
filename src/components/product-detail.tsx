// EN: Product page: pictures and clips, what it does, how to get it and its versions.
// VI: Trang sản phẩm: hình và clip, làm được gì, cách nhận và các phiên bản.
"use client";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { use, useEffect, useState } from "react";
import {
  formatDate,
  money,
  type ProductDetail as Product,
  type Release,
} from "@/lib/api";
import { showcaseOf } from "@/lib/showcase";
import { useLoad } from "@/lib/use-load";
import { Faq } from "./faq";
import { Gallery } from "./gallery";
import { Purchase } from "./orders";
import "./product.css";

// EN: The newest version comes first. A plain link is used because the backend redirects to a
// file.
// VI: Bản mới nhất đứng đầu. Dùng thẻ liên kết thường vì backend chuyển hướng đến tệp.
function Releases({ releases }: { releases: Release[] }) {
  return (
    <section>
      <h2>Các phiên bản</h2>
      <ul className="mt-5 space-y-4">
        {releases.map((release, index) => (
          <li
            key={release.id}
            className="panel flex flex-wrap items-start justify-between gap-5"
          >
            <div className="min-w-0 flex-1 basis-60">
              <h3 className="text-lg font-semibold break-words">
                Phiên bản {release.version}
              </h3>
              <p className="mt-1 text-sm text-muted">
                {index === 0 ? "Mới nhất, phát hành ngày " : "Phát hành ngày "}
                {formatDate(release.created_at)}
              </p>
              {release.notes && (
                <p className="mt-4 break-words whitespace-pre-line">
                  {release.notes}
                </p>
              )}
            </div>
            <a className="button" href={`/api/releases/${release.id}/download`}>
              Tải bản {release.version}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

// EN: On phones, keeps the price in reach while the purchase box is off screen.
// VI: Trên điện thoại, giữ giá trong tầm tay khi khung đặt mua nằm ngoài màn hình.
function BuyBar({ product }: { product: Product }) {
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setHidden(entry.isIntersecting),
    );
    observer.observe(document.getElementById("mua")!);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="buybar" hidden={hidden}>
      <strong className={product.price ? "text-accent" : "text-good"}>
        {money(product.price)}
      </strong>
      <a className="button button-primary" href="#mua">
        {product.price ? "Đến mục đặt mua" : "Đến mục tải về"}
      </a>
    </div>
  );
}

// EN: In this Next.js version params is a Promise, and use() waits for it inside a Suspense
// boundary.
// VI: Ở phiên bản Next.js này, params là một Promise và use() chờ giá trị bên trong Suspense.
export function ProductDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { data, error, reload } = useLoad<Product>(
    `/products/${encodeURIComponent(slug)}`,
  );
  if (error) {
    return (
      <div className="page">
        <p role="alert" className="text-bad">
          {error}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button className="button" onClick={reload}>
            Thử lại
          </button>
          <Link className="button" href="/#san-pham">
            Xem kho sản phẩm
          </Link>
        </div>
      </div>
    );
  }
  if (!data) return <p className="page text-muted">Đang tải sản phẩm</p>;
  const showcase = showcaseOf(data.slug);
  return (
    <div className="wrap product">
      <Link className="back" href="/#san-pham">
        <ArrowLeft size={17} />
        Kho sản phẩm
      </Link>
      <div className="product-grid">
        <Gallery key={data.id} product={data} media={showcase?.media ?? []} />
        <div className="product-side">
          <h1>{data.name}</h1>
          <p className="lead">{data.summary}</p>
          <Purchase key={data.id} product={data} />
          {showcase && (
            <>
              <h2>Làm được gì</h2>
              <ul className="features">
                {showcase.features.map((feature) => (
                  <li key={feature}>
                    <Check size={17} />
                    {feature}
                  </li>
                ))}
              </ul>
              <h2>Cần có trước khi cài</h2>
              <ul className="needs">
                {showcase.needs.map((need) => (
                  <li key={need}>{need}</li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div className="product-more">
          {data.description && (
            <section>
              <h2>Giới thiệu</h2>
              <p className="mt-4 leading-relaxed break-words whitespace-pre-line">
                {data.description}
              </p>
            </section>
          )}
          {!data.price && data.releases.length > 0 && (
            <Releases releases={data.releases} />
          )}
        </div>
      </div>
      <Faq />
      {(data.price > 0 || data.releases.length > 0) && (
        <BuyBar product={data} />
      )}
    </div>
  );
}
