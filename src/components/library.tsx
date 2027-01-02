"use client";
import { useState } from "react";
import { BookOpen, Search } from "lucide-react";
import Link from "next/link";
import { useLoad } from "@/lib/use-load";
import { formatDate, type Release, type Product } from "@/lib/api";
import { Art } from "./art";
import { Download } from "./download";

type Entry = {
  id: number;
  created_at: string;
  product: Pick<Product, "id" | "name" | "category"> & { releases: Release[] };
};
export function Library() {
  const { data, error, reload } = useLoad<Entry[]>("/library");
  const [query, setQuery] = useState("");
  const found = data?.filter(({ product }) =>
    product.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section id="thu-vien" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 text-2xl font-semibold">
          <BookOpen className="text-accent" size={24} />
          Thư viện của tôi
        </h2>
        {data && data.length > 2 && (
          <label className="search">
            <Search size={16} />
            <input
              type="search"
              aria-label="Tìm trong thư viện"
              placeholder="Tìm sản phẩm đã mua"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        )}
      </div>
      {error ? (
        <p role="alert">
          {error}{" "}
          <button className="button" onClick={reload}>
            Thử lại
          </button>
        </p>
      ) : !data ? (
        <p>Đang tải thư viện…</p>
      ) : !data.length ? (
        <div className="panel flex flex-wrap items-center gap-5">
          <Art id={1} className="h-20 w-28 shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1 basis-52">
            <strong>Chưa có sản phẩm đã mua</strong>
            <p className="mt-1 text-sm text-muted">
              Sau khi xác nhận thanh toán, bạn có thể tải lại từng phiên bản tại
              đây.
            </p>
          </div>
          <Link className="button" href="/#san-pham">
            Xem sản phẩm
          </Link>
        </div>
      ) : !found?.length ? (
        <p>Không có sản phẩm phù hợp.</p>
      ) : (
        found.map(({ id, product: p, created_at }) => {
          const [latest, ...older] = p.releases;
          return (
            <article key={id} className="panel space-y-4 break-words">
              <div className="flex flex-wrap items-center gap-4">
                <Art id={p.id} className="size-16 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1 basis-44">
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                    {p.category === "skill" ? "Skill AI" : "Tool"}
                  </p>
                  <h3 className="my-1 text-xl font-semibold">{p.name}</h3>
                  <Link
                    className="text-sm text-muted underline"
                    href={"/don-hang/" + id}
                  >
                    Đơn #{id} · {formatDate(created_at)}
                  </Link>
                </div>
                {latest && (
                  <Download
                    release={latest}
                    label={"Tải bản " + latest.version}
                    paid
                  />
                )}
              </div>
              {latest ? (
                <div className="border-t border-line pt-4 text-sm">
                  <strong>
                    Bản mới nhất · {formatDate(latest.created_at)}
                  </strong>
                  {latest.notes && (
                    <p className="mt-2 whitespace-pre-line text-muted">
                      {latest.notes}
                    </p>
                  )}
                </div>
              ) : (
                <p>
                  Chưa có bản tải trực tiếp.{" "}
                  <Link
                    className="text-accent underline"
                    href={"/don-hang/" + id}
                  >
                    Xem cách nhận sản phẩm
                  </Link>
                </p>
              )}
              {older.length > 0 && (
                <details>
                  <summary>Phiên bản trước ({older.length})</summary>
                  {older.map((r) => (
                    <div
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-3"
                    >
                      <div className="min-w-0 flex-1 basis-48">
                        <p>{formatDate(r.created_at)}</p>
                        <p className="text-sm whitespace-pre-line text-muted">
                          {r.notes}
                        </p>
                      </div>
                      <Download
                        release={r}
                        label={"Tải bản " + r.version}
                        paid
                        primary={false}
                      />
                    </div>
                  ))}
                </details>
              )}
            </article>
          );
        })
      )}
    </section>
  );
}
