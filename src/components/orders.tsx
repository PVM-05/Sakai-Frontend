"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Art } from "./art";
import { useAuth } from "./auth";
import { Download } from "./download";
import {
  api,
  errorText,
  formatDate,
  money,
  orderStatuses as statuses,
  type Order,
  type ProductDetail,
} from "@/lib/api";
import { useLoad } from "@/lib/use-load";

export function Orders({ admin = false }: { admin?: boolean }) {
  const { data, error, reload } = useLoad<Order[]>(
    admin ? "/admin/orders" : "/orders",
  );
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Order["status"] | "all">("all");
  const [search, setSearch] = useState("");
  // EN: Matches the transfer message, the order number or the email.
  // VI: Khớp với nội dung chuyển khoản, số đơn hoặc email.
  const wanted = search.trim().toLowerCase().replace(/^#/, "");
  const found = data?.filter(
    (o) =>
      !wanted ||
      String(o.id) === wanted ||
      o.code.toLowerCase() === wanted ||
      o.email?.toLowerCase().includes(wanted),
  );
  const orders = found?.filter((o) => status === "all" || o.status === status);
  async function decide(id: number, next: "paid" | "cancelled") {
    if (
      !confirm(
        (next === "paid"
          ? "Đã nhận đủ tiền và mở quyền tải cho đơn"
          : "Hủy đơn") +
          " #" +
          id +
          "?",
      )
    )
      return;
    setBusy(true);
    setNotice("");
    try {
      await api("/admin/orders/" + id, "PATCH", { status: next });
      await reload();
    } catch (e) {
      setNotice(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="my-10 space-y-4">
      <h2 className="text-2xl font-semibold">Đơn hàng</h2>
      {(error || notice) && (
        <p role="alert" className="text-bad">
          {error || notice}{" "}
          {error && (
            <button className="button" onClick={reload}>
              Thử lại
            </button>
          )}
        </p>
      )}
      {admin && data && data.length > 0 && (
        <>
        <label className="search">
          <Search size={18} />
          <span className="sr-only">Tìm đơn</span>
          <input
            type="search"
            placeholder="Mã đơn hoặc email"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <div className="filters">
          {(["all", "pending", "paid", "cancelled"] as const).map((key) => (
            <button
              key={key}
              aria-pressed={key === status}
              onClick={() => setStatus(key)}
            >
              {key === "all" ? "Tất cả" : statuses[key]}
              <span className="count">
                {found?.filter((o) => key === "all" || o.status === key).length}
              </span>
            </button>
          ))}
        </div>
        </>
      )}
      {data && data.length > 0 && !orders?.length && (
        <p className="text-muted">Không có đơn nào khớp.</p>
      )}
      {!error && !data && <p className="text-muted">Đang tải đơn hàng</p>}
      {data?.length === 0 && (
        <div className="panel">
          <p className="text-muted">Chưa có đơn hàng.</p>
          {!admin && (
            <Link className="button mt-4" href="/#san-pham">
              Xem kho sản phẩm
            </Link>
          )}
        </div>
      )}
      {orders?.map((o) => (
        <article className="panel order" key={o.id}>
          <Art id={o.product.id} className="order-art" />
          <div className="min-w-0">
            <h3>{o.product.name}</h3>
            <p className="text-sm text-muted">
              Đơn #{o.id}, ngày {formatDate(o.created_at)}
            </p>
          </div>
          <div className="order-state">
            <strong>{money(o.price)}</strong>
            <span className={"status " + o.status}>{statuses[o.status]}</span>
          </div>
          <div className="order-actions">
            {admin ? (
              <>
                <a href={"mailto:" + o.email} className="break-all underline">
                  {o.email}
                </a>
                {o.status === "pending" && (
                  <p className="text-sm">
                    Nội dung chuyển khoản: <strong>{o.code}</strong>
                  </p>
                )}
                {o.status === "pending" && (
                  <div className="flex flex-wrap gap-3">
                    <button
                      disabled={busy}
                      className="button button-primary"
                      onClick={() => decide(o.id, "paid")}
                    >
                      Đã nhận tiền
                    </button>
                    <button
                      disabled={busy}
                      className="button"
                      onClick={() => decide(o.id, "cancelled")}
                    >
                      Hủy đơn
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-wrap gap-3">
                {o.status === "paid" && o.product.latest && (
                  <Download release={o.product.latest} paid />
                )}
                <Link
                  className={"button" + (o.status === "pending" ? " button-primary" : "")}
                  href={"/don-hang/" + o.id}
                >
                  {o.status === "pending" ? "Thanh toán" : "Xem đơn"}
                </Link>
              </div>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}

function Checkout({ product: p }: { product: ProductDetail }) {
  const router = useRouter();
  const { data, error, reload } = useLoad<Order[]>("/orders");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const order = data?.find(
    (o) => o.product.id === p.id && o.status !== "cancelled",
  );
  async function buy() {
    setBusy(true);
    setNotice("");
    try {
      const { id } = await api<Order>("/orders", "POST", {
        product_id: p.id,
        price: p.price,
      });
      router.push("/don-hang/" + id);
    } catch (e) {
      setNotice(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  if (error)
    return (
      <>
        <p role="alert">{error}</p>
        <button className="button" onClick={reload}>
          Thử lại
        </button>
      </>
    );
  if (!data) return <p>Đang kiểm tra đơn hàng…</p>;
  if (order?.status === "paid")
    return (
      <div className="grid gap-3">
        <strong>Đơn #{order.id} đã thanh toán</strong>
        {p.latest && <Download release={p.latest} paid />}
        <Link className="underline" href={"/don-hang/" + order.id}>
          Xem đơn hàng
        </Link>
      </div>
    );
  if (order)
    return (
      <>
        <p role="status">
          Bạn đã đặt mua, đơn #{order.id}, {money(order.price)}.
        </p>
        <Link className="button button-primary" href={"/don-hang/" + order.id}>
          Tiếp tục thanh toán
        </Link>
      </>
    );
  return (
    <>
      <p>
        Đặt mua chưa trừ tiền. Cách thanh toán hiện ở bước tiếp theo.
      </p>
      <button className="button button-primary" disabled={busy} onClick={buy}>
        {busy ? "Đang gửi…" : "Xác nhận đặt mua"}
      </button>
      {notice && <p role="alert">{notice}</p>}
    </>
  );
}
export function Purchase({ product: p }: { product: ProductDetail }) {
  const { user, error } = useAuth();
  if (!p.price) {
    return (
      <div id="mua" className="buy">
        <p className="price text-good">{money(p.price)}</p>
        <Download release={p.latest} />
        <p className="text-sm text-muted">
          {p.latest
            ? `Phiên bản ${p.latest.version}, ngày ${formatDate(p.latest.created_at)}. Không cần tạo tài khoản.`
            : "Bộ cài đang được chuẩn bị. Hãy quay lại trang này sau."}
        </p>
      </div>
    );
  }
  return (
    <div id="mua" className="buy">
      <p className="price text-accent">{money(p.price)}</p>
      {user ? (
        <Checkout key={user.id} product={p} />
      ) : (
        error || (
          <Link
            className="button button-primary"
            href={"/dang-nhap?tiep=/san-pham/" + p.slug}
          >
            Đăng nhập để đặt mua
          </Link>
        )
      )}
    </div>
  );
}
