// EN: Large introduction of one product, used while the store has only a few.
// VI: Phần giới thiệu lớn cho một sản phẩm, dùng khi cửa hàng còn ít sản phẩm.
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { formatDate, money, type Product } from "@/lib/api";
import { showcaseOf } from "@/lib/showcase";
import { Art } from "./art";
import { Download } from "./download";
import "./featured.css";

export function Featured({ product: p }: { product: Product }) {
  const page = "/san-pham/" + p.slug;
  const features = showcaseOf(p.slug)?.features ?? [];
  return (
    <article className="featured">
      <Link href={page} className="featured-image" aria-label={`Xem ${p.name}`}>
        {p.image_path ? (
          <Image
            src={p.image_path}
            fill
            alt={`Màn hình ${p.name}`}
            sizes="(max-width: 900px) 90vw, 680px"
          />
        ) : (
          <Art id={p.id} className="size-full" />
        )}
      </Link>
      <div>
        <h3>{p.name}</h3>
        <p className="lead">{p.summary}</p>
        {features.length > 0 && (
          <ul>
            {features.map((feature) => (
              <li key={feature}>
                <Check size={17} />
                {feature}
              </li>
            ))}
          </ul>
        )}
        <div className="featured-actions">
          {p.price ? (
            <Link className="button button-primary" href={page}>
              Xem và đặt mua
            </Link>
          ) : (
            <>
              <Download release={p.latest} />
              <Link className="button" href={page}>
                Xem chi tiết
              </Link>
            </>
          )}
        </div>
        <p className="mt-4 text-sm text-muted">
          {money(p.price)}
          {p.latest &&
            `, phiên bản ${p.latest.version} ngày ${formatDate(p.latest.created_at)}`}
        </p>
      </div>
    </article>
  );
}

export function FeaturedSkeleton() {
  return (
    <div role="status" aria-label="Đang tải sản phẩm" className="featured skeleton">
      <div className="featured-image bone" />
      <div>
        <i className="bone h-10 w-3/4" />
        <i className="bone mt-5 h-5 w-full" />
        <i className="bone mt-2 h-5 w-2/3" />
        <i className="bone mt-8 h-28 w-full" />
        <i className="bone mt-8 h-12 w-1/2" />
      </div>
    </div>
  );
}
