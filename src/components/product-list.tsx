"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Gift,
  Search,
  Sparkles,
  Wrench,
  LayoutGrid,
} from "lucide-react";
import { type Product, money } from "@/lib/api";
import { useLoad } from "@/lib/use-load";
import { Art } from "./art";
import { Featured, FeaturedSkeleton } from "./featured";

const filters = [
  ["all", "Tất cả", LayoutGrid],
  ["skill", "Skill AI", Sparkles],
  ["tool", "Tool", Wrench],
  ["free", "Miễn phí", Gift],
] as const;
const matches = (p: Product, filter: string) =>
  filter === "all" || (filter === "free" ? !p.price : p.category === filter);
const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");

function Card({ product: p }: { product: Product }) {
  return (
    <Link className="card" href={"/san-pham/" + p.slug}>
      <Art id={p.id} className="cover">
        {p.image_path && p.image_path !== "/xoa-phu-de.webp" && (
          <Image
            src={p.image_path}
            fill
            alt=""
            sizes="400px"
            className="object-cover"
          />
        )}
        <span>
          {p.category === "skill" ? (
            <>
              <Sparkles size={14} /> Skill AI
            </>
          ) : (
            <>
              <Wrench size={14} /> Tool
            </>
          )}
        </span>
      </Art>
      <div className="caption">
        <h3>{p.name}</h3>
        <p>{p.summary}</p>
        <div className="flex items-center justify-between border-t border-line pt-4 font-semibold">
          <span className={p.price ? "text-accent" : "text-good"}>
            {money(p.price)}
          </span>
          <ArrowUpRight size={21} />
        </div>
      </div>
    </Link>
  );
}

// EN: Search and filters only help once there are enough products to look through.
// VI: Tìm kiếm và bộ lọc chỉ có ích khi có đủ nhiều sản phẩm để tìm.
const FEW_PRODUCTS = 3;

export function ProductList() {
  const { data, error, reload } = useLoad<Product[]>("/products");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  // EN: The catalogue changes height after the first request, moving every section below it.
  // VI: Kho sản phẩm đổi chiều cao sau lần tải đầu, làm lệch mọi mục bên dưới.
  const loaded = Boolean(data);
  useEffect(() => {
    const id = location.hash.slice(1);
    if (loaded && ["video", "huong-dan", "faq"].includes(id)) {
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    }
  }, [loaded]);
  const products = data?.filter(
    (p) =>
      matches(p, filter) &&
      normalize(p.name + " " + p.summary).includes(normalize(query.trim())),
  );
  if (!data || data.length <= FEW_PRODUCTS) {
    return (
      <section id="san-pham">
        <div className="toolbar">
          <h2>Kho sản phẩm</h2>
        </div>
        {data?.length === 0 ? (
          <p>Cửa hàng chưa có sản phẩm nào.</p>
        ) : data ? (
          <>
            <Featured product={data[0]} />
            {data.length > 1 && (
              <div className="mt-12 grid gap-6 sm:grid-cols-2">
                {data.slice(1).map((p) => (
                  <Card key={p.id} product={p} />
                ))}
              </div>
            )}
          </>
        ) : error ? (
          <p role="alert">
            {error}{" "}
            <button className="button" onClick={reload}>
              Thử lại
            </button>
          </p>
        ) : (
          <FeaturedSkeleton />
        )}
      </section>
    );
  }
  return (
    <section id="san-pham">
      <div className="toolbar">
        <h2>Kho sản phẩm</h2>
        <div className="filters">
          {filters.map(([key, name, Icon]) => (
            <button
              key={key}
              aria-pressed={key === filter}
              onClick={() => setFilter(key)}
            >
              <Icon size={16} />
              {name}
              <span className="count">
                {data.filter((p) => matches(p, key)).length}
              </span>
            </button>
          ))}
        </div>
        <label className="search">
          <Search size={18} />
          <input
            type="search"
            aria-label="Tìm sản phẩm"
            placeholder="Tìm sản phẩm..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <p role="status" className="sr-only">
        {products && `${products.length} sản phẩm`}
      </p>
      {!products?.length ? (
        <p>
          Không tìm thấy sản phẩm.{" "}
          <button
            className="button"
            onClick={() => {
              setQuery("");
              setFilter("all");
            }}
          >
            Xem tất cả
          </button>
        </p>
      ) : (
        <div key={filter} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <Card key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}
