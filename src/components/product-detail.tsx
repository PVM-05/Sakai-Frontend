// EN: Product page: description, image and the versions available for download.
// VI: Trang sản phẩm: mô tả, hình ảnh và các phiên bản có thể tải.
"use client";
import { Purchase } from "./orders";

import Link from "next/link";
import Image from "next/image";
import { use } from "react";
import {
  formatDate,
  type ProductDetail as Product,
  type Release,
} from "@/lib/api";
import { useLoad } from "@/lib/use-load";

// EN: The newest version comes first and has the highlighted button. A plain link is used
// because the backend redirects to a file.
// VI: Bản mới nhất đứng đầu và có nút nổi bật. Dùng thẻ liên kết thường vì backend chuyển
// hướng đến tệp.
function Releases({ releases }: { releases: Release[] }) {
  if (releases.length === 0) {
    return <p className="mt-4 text-muted">Chưa có bản nào được phát hành.</p>;
  }
  return (
    <ul className="mt-6 space-y-4">
      {releases.map((release, index) => (
        <li
          key={release.id}
          className="panel flex flex-wrap items-start justify-between gap-5"
        >
          <div className="min-w-0 flex-1 basis-72">
            <h3 className="text-xl font-semibold break-words">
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
          <a
            className={`button ${index === 0 ? "button-primary" : ""}`}
            href={`/api/releases/${release.id}/download`}
          >
            Tải bản {release.version}
          </a>
        </li>
      ))}
    </ul>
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
  const { data, error } = useLoad<Product>(
    `/products/${encodeURIComponent(slug)}`,
  );
  if (error) {
    return (
      <p role="alert" className="page text-bad">
        {error}
      </p>
    );
  }
  if (!data) return <p className="page text-muted">Đang tải sản phẩm</p>;
  return (
    <div className="page">
      <h1 className="text-4xl font-semibold break-words sm:text-5xl">
        {data.name}
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">{data.summary}</p>
      {data.slug === "sakai-studio" && (
        <Link className="button mt-4" href="/#video">
          Xem video minh họa
        </Link>
      )}
      <Purchase key={data.id} product={data} />
      {data.image_path && (
        <Image
          src={data.image_path}
          alt={`Màn hình ${data.name}`}
          width={1600}
          height={851}
          loading="eager"
          sizes="(max-width: 1152px) 100vw, 1088px"
          className="mt-10 h-auto w-full rounded-lg border border-line"
        />
      )}
      <p className="mt-10 max-w-2xl leading-relaxed break-words whitespace-pre-line">
        {data.description}
      </p>
      {!data.price && (
        <>
          <h2 className="mt-14 text-2xl font-semibold">Tải về</h2>
          <Releases releases={data.releases} />
        </>
      )}
    </div>
  );
}
