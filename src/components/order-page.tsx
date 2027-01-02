// EN: Order page: where the order stands, how to pay, and the download once it is paid.
// VI: Trang đơn hàng: đơn đang ở bước nào, cách thanh toán và nút tải khi đã thanh toán.
"use client";
import Link from "next/link";
import { ArrowLeft, Check, Copy } from "lucide-react";
import { use, useEffect, useState } from "react";
import { api, errorText, formatDate, money, orderStatuses, type Order } from "@/lib/api";
import { useLoad } from "@/lib/use-load";
import { Art } from "./art";
import { RequireUser } from "./auth";
import { Download } from "./download";
import "./order.css";

const REFRESH_MS = 10_000;

function CopyRow({ label, value, copy = value }: { label: string; value: string; copy?: string }) {
  const [state, setState] = useState<"" | "done" | "failed">("");
  useEffect(() => {
    if (!state) return;
    const timer = setTimeout(() => setState(""), 2500);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <div className="pay-row">
      <dt>{label}</dt>
      <dd>{value}</dd>
      <button
        className="button gap-2"
        aria-label={`Sao chép ${label.toLowerCase()}`}
        onClick={() =>
          navigator.clipboard.writeText(copy).then(
            () => setState("done"),
            () => setState("failed"),
          )
        }
      >
        {state === "done" ? <Check size={16} /> : <Copy size={16} />}
        <span aria-live="polite">
          {state === "done" ? "Đã chép" : state === "failed" ? "Chưa chép được" : "Sao chép"}
        </span>
      </button>
    </div>
  );
}

function Payment({ order, email }: { order: Order; email: string }) {
  if (!order.payment)
    return (
      <p>
        Sakai sẽ gửi hướng dẫn thanh toán {money(order.price)} qua {email}. Bạn chưa cần làm gì
        thêm.
      </p>
    );
  return (
    <>
      <p>Chuyển đúng số tiền và nội dung dưới đây để Sakai tìm ra đơn của bạn.</p>
      <dl className="pay">
        <CopyRow label="Số tiền" value={money(order.price)} copy={String(order.price)} />
        <CopyRow label="Nội dung" value={order.code} />
        <CopyRow label="Số tài khoản" value={order.payment.account} />
        <div className="pay-row">
          <dt>Chủ tài khoản</dt>
          <dd>{order.payment.holder}</dd>
        </div>
        <div className="pay-row">
          <dt>Ngân hàng</dt>
          <dd>{order.payment.bank}</dd>
        </div>
      </dl>
      <p className="text-muted">
        Sakai kiểm tra và xác nhận thủ công. Trang này tự cập nhật khi đơn được xác nhận.
      </p>
    </>
  );
}

// EN: Sent as feedback with the order number in front, so it reaches the same admin list.
// VI: Gửi dưới dạng góp ý có mã đơn ở đầu, nên nằm chung danh sách của quản trị.
function Ask({ order }: { order: Order }) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const message = String(new FormData(form).get("message")).trim();
    if (!message) return setError("Hãy nhập nội dung cần hỏi");
    setBusy(true);
    setError("");
    setDone(false);
    try {
      await api("/feedback", "POST", { message: `Đơn #${order.id}: ${message}` });
      form.reset();
      setDone(true);
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="ask">
      <summary>Hỏi Sakai về đơn này</summary>
      <form onSubmit={submit}>
        <label className="block">
          Nội dung
          <textarea className="field" name="message" rows={3} maxLength={4900} required />
        </label>
        {error && (
          <p role="alert" className="mt-3 text-bad">
            {error}
          </p>
        )}
        {done && (
          <p role="status" className="mt-3 text-good">
            Đã gửi. Câu trả lời sẽ hiện trong <Link className="underline" href="/tai-khoan">Tài khoản</Link>.
          </p>
        )}
        <button className="button mt-4" disabled={busy}>
          {busy ? "Đang gửi…" : "Gửi câu hỏi"}
        </button>
      </form>
    </details>
  );
}

function Steps({ paid }: { paid: boolean }) {
  const now = paid ? 2 : 1;
  return (
    <ol className="steps">
      {["Đặt mua", "Thanh toán", "Nhận sản phẩm"].map((name, index) => (
        <li
          key={name}
          className={index < now ? "done" : undefined}
          aria-current={index === now ? "step" : undefined}
        >
          <span className="dot">{index < now ? <Check size={16} /> : index + 1}</span>
          {name}
          {index < now && <span className="sr-only">, đã xong</span>}
        </li>
      ))}
    </ol>
  );
}

function OrderView({ id, email }: { id: string; email: string }) {
  const { data: order, error, missing, reload } = useLoad<Order>(
    `/orders/${encodeURIComponent(id)}`,
  );
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const waiting = order?.status === "pending";

  // EN: Picks up the administrator's decision without a page reload.
  // VI: Nhận quyết định của quản trị mà không cần tải lại trang.
  useEffect(() => {
    if (!waiting) return;
    const check = () => {
      if (!document.hidden) reload();
    };
    const timer = setInterval(check, REFRESH_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [waiting, reload]);

  async function cancel() {
    if (!confirm("Hủy đơn này? Nếu đã chuyển tiền, hãy nhắn Sakai thay vì hủy.")) return;
    setBusy(true);
    setNotice("");
    try {
      await api(`/orders/${id}/cancel`, "POST");
    } catch (reason) {
      setNotice(errorText(reason));
    }
    await reload();
    setBusy(false);
  }

  if (!order) {
    if (!error) return <p className="text-muted">Đang tải đơn hàng</p>;
    return (
      <>
        <h1 className="text-3xl font-semibold">
          {missing ? "Không tìm thấy đơn hàng" : "Chưa mở được đơn hàng"}
        </h1>
        <p role="alert" className="mt-3 text-muted">
          {missing ? "Đường dẫn bị sai hoặc đơn thuộc tài khoản khác." : error}
        </p>
        {!missing && (
          <button className="button button-primary mt-6" onClick={reload}>
            Thử lại
          </button>
        )}
      </>
    );
  }

  const product = "/san-pham/" + order.product.slug;
  return (
    <>
      <div className="order-head">
        <Art id={order.product.id} className="order-art" />
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold break-words">{order.product.name}</h1>
          <p className="mt-1 text-muted">
            Đơn #{order.id}, ngày {formatDate(order.created_at)}
          </p>
        </div>
        <div className="order-state">
          <strong>{money(order.price)}</strong>
          <span className={"status " + order.status}>{orderStatuses[order.status]}</span>
        </div>
      </div>
      {order.status !== "cancelled" && <Steps paid={order.status === "paid"} />}
      <section className="panel order-body" aria-live="polite">
        {waiting && (
          <>
            <h2>Thanh toán</h2>
            <Payment order={order} email={email} />
          </>
        )}
        {order.status === "paid" && (
          <>
            <h2>Nhận sản phẩm</h2>
            <Link className="text-accent underline" href="/tai-khoan#thu-vien">Xem các phiên bản trong thư viện</Link>
            {order.product.latest ? (
              <>
                <p>Sakai đã nhận tiền. Bạn có thể quay lại trang này để tải bất cứ lúc nào.</p>
                <div>
                  <Download
                    release={order.product.latest}
                    paid
                    label={`Tải ${order.product.name}`}
                  />
                </div>
                <p className="text-muted">
                  Phiên bản {order.product.latest.version}, ngày{" "}
                  {formatDate(order.product.latest.created_at)}
                </p>
              </>
            ) : (
              <p>
                Sakai đã nhận tiền và sẽ gửi tệp qua {email}. Nếu chưa nhận được, hãy hỏi Sakai ở
                bên dưới.
              </p>
            )}
          </>
        )}
        {order.status === "cancelled" && (
          <>
            <h2>Đơn đã hủy</h2>
            <p>Bạn có thể đặt lại từ trang sản phẩm. Giá áp dụng là giá lúc đặt lại.</p>
            <div>
              <Link className="button button-primary" href={product}>
                Xem lại sản phẩm
              </Link>
            </div>
          </>
        )}
        {notice && (
          <p role="alert" className="text-bad">
            {notice}
          </p>
        )}
      </section>
      <Ask order={order} />
      {waiting && (
        <button className="cancel" disabled={busy} onClick={cancel}>
          {busy ? "Đang hủy…" : "Hủy đơn"}
        </button>
      )}
    </>
  );
}

export function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <RequireUser>
      {(user) => (
        <div className="page max-w-3xl">
          <Link className="back" href="/tai-khoan">
            <ArrowLeft size={17} />
            Đơn hàng của tôi
          </Link>
          <OrderView key={user.id + "/" + id} id={id} email={user.email} />
        </div>
      )}
    </RequireUser>
  );
}
