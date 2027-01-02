// EN: Product page: pictures and clips, what it does, how to get it and its versions.
// VI: Trang sản phẩm: hình và clip, làm được gì, cách nhận và các phiên bản.
"use client";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { use, useEffect, useRef, useState } from "react";
import {
  formatDate,
  money,
  type ProductDetail as Product,
  type Release,
} from "@/lib/api";
import { useLoad } from "@/lib/use-load";
import { Download } from "./download";
import { Faq } from "./faq";
import { Gallery } from "./gallery";
import { Purchase } from "./orders";
import { ProductSkeleton } from "./skeleton";
import "./product.css";

// EN: The newest version comes first.
// VI: Bản mới nhất đứng đầu.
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
            <Download
              release={release}
              label={`Tải bản ${release.version}`}
              primary={false}
            />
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
  const bar = useRef<HTMLDivElement>(null);
  // EN: Next.js keeps earlier product pages in the document, so look only inside this page.
  // VI: Next.js giữ lại các trang sản phẩm đã mở, nên chỉ tìm trong trang này.
  const box = () => bar.current!.parentElement!.querySelector("#mua")!;
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setHidden(entry.isIntersecting),
    );
    observer.observe(box());
    return () => observer.disconnect();
  }, []);
  return (
    <div className="buybar" hidden={hidden} ref={bar}>
      <strong className={product.price ? "text-accent" : "text-good"}>
        {money(product.price)}
      </strong>
      <button
        className="button button-primary"
        onClick={() => box().scrollIntoView({ block: "center" })}
      >
        {product.price ? "Đến mục đặt mua" : "Đến mục tải về"}
      </button>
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
  const { data, error, missing, reload } = useLoad<Product>(
    `/products/${encodeURIComponent(slug)}`,
  );
  if (error) {
    return (
      <div className="page">
        <h1 className="text-3xl font-semibold">
          {missing ? "Không tìm thấy sản phẩm" : "Chưa mở được sản phẩm"}
        </h1>
        <p role="alert" className="mt-3 text-muted">
          {missing ? "Đường dẫn bị sai hoặc sản phẩm không còn bán." : error}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {!missing && (
            <button className="button button-primary" onClick={reload}>
              Thử lại
            </button>
          )}
          <Link
            className={missing ? "button button-primary" : "button"}
            href="/#san-pham"
          >
            Xem kho sản phẩm
          </Link>
        </div>
      </div>
    );
  }
  if (!data) return <ProductSkeleton />;
  const showcase = data.showcase;
  return (
    <div className="wrap product">
      <Link className="back" href="/#san-pham">
        <ArrowLeft size={17} />
        Kho sản phẩm
      </Link>
      <div className="product-grid">
        <Gallery key={data.id} product={data} media={showcase.media} />
        <div className="product-side">
          <p className="mb-3 break-words text-xs font-semibold uppercase tracking-widest text-accent">
            {data.category === "skill" ? "Skill AI" : "Tool"}
            {data.latest && " · v" + data.latest.version}
          </p>
          <h1>{data.name}</h1>
          <p className="lead">{data.summary}</p>
          <Purchase key={data.id} product={data} />
          {showcase.features.length > 0 && (
            <>
              <h2>Làm được gì</h2>
              <ul className="features">
                {showcase.features.map((feature, i) => (
                  <li key={i}>
                    <Check size={17} />
                    {feature}
                  </li>
                ))}
              </ul>
            </>
          )}
          {showcase.needs.length > 0 && (
            <>
              <h2>Cần có trước khi cài</h2>
              <ul className="needs">
                {showcase.needs.map((need, i) => (
                  <li key={i}>{need}</li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div className="product-more">
          {showcase.guide && (
            <section className="panel">
              <h2>Hướng dẫn sử dụng</h2>
              <p className="mt-4 whitespace-pre-line break-words leading-relaxed">
                {showcase.guide}
              </p>
            </section>
          )}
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
      <BuyBar product={data} />
    </div>
  );
}
