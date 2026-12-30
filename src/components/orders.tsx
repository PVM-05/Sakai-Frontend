"use client";
import { useState } from "react";
import Link from "next/link";
import { Art } from "./art";
import { useAuth } from "./auth";
import {
  api,
  errorText,
  formatDate,
  money,
  type Product,
  type ProductDetail,
} from "@/lib/api";
import { useLoad } from "@/lib/use-load";

const statuses = {
  pending: "Chờ xác nhận",
  paid: "Đã thanh toán",
  cancelled: "Đã hủy",
};
type Order = {
  id: number;
  price: number;
  product: Product;
  status: keyof typeof statuses;
  created_at: string;
  email?: string;
};

export function Orders({ admin = false }: { admin?: boolean }) {
  const { data, error, reload } = useLoad<Order[]>(
    admin ? "/admin/orders" : "/orders",
  );
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  async function decide(id: number, status: "paid" | "cancelled") {
    if (
      !confirm(
        (status === "paid"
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
      await api("/admin/orders/" + id, "PATCH", { status });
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
          {error || notice}
        </p>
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
      {data?.map((o) => (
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
              <Link
                className="text-accent underline"
                href={"/san-pham/" + o.product.slug}
              >
                {o.status === "paid" ? "Nhận sản phẩm" : "Xem sản phẩm"}
              </Link>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}

function Checkout({
  product: p,
  email,
}: {
  product: ProductDetail;
  email: string;
}) {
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
      await api("/orders", "POST", { product_id: p.id, price: p.price });
      await reload();
    } catch (e) {
      setNotice(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  if (error) return <p role="alert">{error}</p>;
  if (!data) return <p>Đang kiểm tra đơn hàng…</p>;
  if (order?.status === "paid")
    return (
      <div className="grid gap-3">
        <strong>Đơn #{order.id} đã thanh toán</strong>
        {p.releases.length ? (
          p.releases.map((r) => (
            <a
              className="button button-primary"
              key={r.id}
              href={"/api/releases/" + r.id + "/download"}
            >
              Tải bản {r.version}
            </a>
          ))
        ) : (
          <p>Chưa có tệp tải trực tiếp. Sakai sẽ gửi sản phẩm qua {email}.</p>
        )}
      </div>
    );
  if (order)
    return (
      <p role="status">
        Đơn #{order.id}, {money(order.price)}, đang chờ xác nhận. Sakai sẽ liên
        hệ qua {email} để hướng dẫn thanh toán.{" "}
        <Link className="underline" href="/tai-khoan">
          Xem đơn hàng
        </Link>
      </p>
    );
  return (
    <>
      <p>
        Sakai sẽ gửi hướng dẫn thanh toán qua {email}. Đặt mua chưa trừ tiền.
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
    const latest = p.releases[0];
    return (
      <div id="mua" className="buy">
        <p className="price text-good">{money(p.price)}</p>
        {latest ? (
          <>
            <a
              className="button button-primary"
              href={`/api/releases/${latest.id}/download`}
            >
              Tải bản {latest.version}
            </a>
            <p className="text-sm text-muted">Không cần tạo tài khoản.</p>
          </>
        ) : (
          <p className="text-muted">
            Chưa có bản nào được phát hành. Khi có, nút tải sẽ nằm ở đây.
          </p>
        )}
      </div>
    );
  }
  return (
    <div id="mua" className="buy">
      <p className="price text-accent">{money(p.price)}</p>
      {user ? (
        <Checkout key={user.id} product={p} email={user.email} />
      ) : (
        error || (
          <Link
            className="button button-primary"
            href="/dang-nhap"
            onClick={() => sessionStorage.setItem("purchase", p.slug)}
          >
            Đăng nhập để đặt mua
          </Link>
        )
      )}
    </div>
  );
}
