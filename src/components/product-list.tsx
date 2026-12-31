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
import { CardSkeletons } from "./skeleton";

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
              {data && (
                <span className="count">
                  {data.filter((p) => matches(p, key)).length}
                </span>
              )}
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
      {error ? (
        <p role="alert">
          {error}{" "}
          <button className="button" onClick={reload}>
            Thử lại
          </button>
        </p>
      ) : !products ? (
        <CardSkeletons />
      ) : !products.length ? (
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
            <Link className="card" href={"/san-pham/" + p.slug} key={p.id}>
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
          ))}
        </div>
      )}
    </section>
  );
}
