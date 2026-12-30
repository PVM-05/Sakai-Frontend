"use client";
import { useState } from "react";
import Link from "next/link";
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
      {!error && !data && "Đang tải…"}
      {data?.length === 0 && "Chưa có đơn hàng."}
      {data?.map((o) => (
        <article className="panel space-y-3" key={o.id}>
          <div className="flex flex-wrap justify-between gap-3">
            <strong>
              #{o.id} · {o.product.name}
            </strong>
            <span>{money(o.price)}</span>
          </div>
          <p>
            {formatDate(o.created_at)} · {statuses[o.status]}
          </p>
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
      <div className="space-y-3">
        <strong>Đã thanh toán · Đơn #{order.id}</strong>
        {p.releases.length ? (
          p.releases.map((r) => (
            <a
              className="button button-primary mr-2 block"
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
        Đơn #{order.id} · {money(order.price)} đang chờ xác nhận. Sakai sẽ liên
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
  if (!p.price) return <p className="mt-5 font-semibold text-good">Miễn phí</p>;
  return (
    <div className="panel mt-6 max-w-2xl space-y-4 break-words">
      <p className="text-2xl font-semibold text-accent">{money(p.price)}</p>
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
