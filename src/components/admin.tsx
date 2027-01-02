"use client";
import { ShowcaseEditor } from "./showcase-editor";
import { Orders } from "./orders";

import { useRef, useState } from "react";
import {
  api,
  errorText,
  formatDate,
  type AdminFeedback,
  money,
  type AdminProduct,
  type AdminRelease,
  type User,
} from "@/lib/api";
import { useLoad } from "@/lib/use-load";
import { RequireUser } from "./auth";

// EN: Sends a change, reloads the list and keeps any error to display.
/** Gửi thay đổi rồi tải lại danh sách, giữ lỗi để hiện trên trang. */
function useChange(reload: () => Promise<void>) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  async function change(path: string, method: string, body: unknown) {
    setBusy(true);
    setError("");
    setDone(false);
    try {
      await api(path, method, body);
      await reload();
      setDone(true);
      return true;
    } catch (reason) {
      setError(errorText(reason));
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { error, busy, done, change };
}

function ErrorLine({ text }: { text: string }) {
  return text ? (
    <p role="alert" className="my-4 text-bad">
      {text}
    </p>
  ) : null;
}

// EN: On a phone the form is far above the list, so bring it into view when editing starts.
// VI: Trên điện thoại, biểu mẫu nằm xa phía trên danh sách nên cần cuộn tới khi bấm Sửa.
function useFormFocus() {
  const box = useRef<HTMLDivElement>(null);
  function show() {
    requestAnimationFrame(() => {
      box.current?.querySelector<HTMLElement>("input, select")?.focus({ preventScroll: true });
      box.current?.scrollIntoView({ block: "start" });
    });
  }
  return { box, show };
}

function Saved({ show }: { show: boolean }) {
  return show ? (
    <p role="status" className="text-good">
      Đã lưu.
    </p>
  ) : null;
}

const row = "flex flex-wrap items-start justify-between gap-4 border-b border-line py-4";

// EN: One form for adding and editing. The key forces React to rebuild it with the values of
// the selected row.
// VI: Một biểu mẫu cho cả thêm và sửa. Thuộc tính key buộc React dựng lại biểu mẫu với giá trị
// của dòng được chọn.
function Products() {
  const { data, error: loadError, reload } = useLoad<AdminProduct[]>("/admin/products");
  const { error, busy, done, change } = useChange(reload);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const { box, show } = useFormFocus();
  const [revision, resetEditor] = useState(0);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const body = {
      name: values.get("name"),
      slug: values.get("slug"),
      category: values.get("category"),
      price: Number(values.get("price")),
      showcase: JSON.parse(String(values.get("showcase"))),
      summary: values.get("summary"),
      description: values.get("description"),
      image_path: values.get("image_path") || null,
      is_published: values.get("is_published") === "on",
    };
    const saved = editing
      ? await change(`/admin/products/${editing.id}`, "PUT", body)
      : await change("/admin/products", "POST", body);
    if (saved) {
      resetEditor(n=>n+1);
      form.reset();
      setEditing(null);
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div ref={box} className="self-start">
      <form key={editing?.id ?? "new"} onSubmit={submit} className="panel space-y-4">
        <h2 className="text-xl font-semibold">
          {editing ? `Sửa ${editing.name}` : "Thêm sản phẩm"}
        </h2>
        <label className="block">
          Tên sản phẩm
          <input className="field" name="name" defaultValue={editing?.name} maxLength={100} required />
        </label>
        <label className="block">
          Đường dẫn
          <input
            className="field"
            name="slug"
            placeholder="ten-san-pham"
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            title="Chữ thường không dấu, số và gạch ngang"
            defaultValue={editing?.slug}
            maxLength={100}
            required
          />
        </label>
        <label className="block">
          Danh mục
          <select className="field" name="category" defaultValue={editing?.category??"tool"}><option value="tool">Tool</option><option value="skill">Skill AI</option></select>
        </label>
        <label className="block">Giá (đồng, nhập 0 nếu miễn phí)
          <input type="number" required min="0" max="2000000000" className="field" name="price" defaultValue={editing?.price}/>
        </label>
        <label className="block">
          Mô tả ngắn
          <textarea
            className="field"
            name="summary"
            rows={2}
            defaultValue={editing?.summary}
            maxLength={300}
            required
          />
        </label>
        <label className="block">
          Mô tả đầy đủ
          <textarea
            className="field"
            name="description"
            rows={6}
            defaultValue={editing?.description}
          />
        </label>
        <label className="block">
          Ảnh trong thư mục public
          <input
            className="field"
            name="image_path"
            placeholder="/ten-anh.webp"
            defaultValue={editing?.image_path ?? ""}
          />
        </label>
        <ShowcaseEditor key={revision} initial={editing?.showcase}/>
        <label className="flex min-h-11 items-center gap-3">
          <input
            className="size-5 accent-accent"
            name="is_published"
            type="checkbox"
            defaultChecked={editing?.is_published}
          />
          Mở bán trên cửa hàng
        </label>
        <p className="text-xs text-muted">Khi ngừng bán, khách đã mua vẫn tải được các phiên bản đang hiện. Để thu hồi tệp, hãy ẩn phiên bản đó.</p>
        <ErrorLine text={error} />
        <Saved show={done && !editing} />
        <div className="sticky bottom-0 flex flex-wrap gap-3 border-t border-line bg-panel py-3">
          <button className="button button-primary" disabled={busy}>
            Lưu sản phẩm
          </button>
          {editing && (
            <button type="button" className="button" onClick={() => setEditing(null)}>
              Bỏ sửa
            </button>
          )}
        </div>
      </form>
      </div>
      <div>
        <ErrorLine text={loadError} />
        {data?.length === 0 && <p className="text-muted">Chưa có sản phẩm nào.</p>}
        <ul>
          {data?.map((product) => (
            <li key={product.id} className={row}>
              <div className="min-w-0">
                <p className="font-semibold break-words">{product.name}</p>
                <p className="text-sm mt-1 text-muted">{product.showcase.media.length} ảnh và video · {product.showcase.features.length} tính năng</p>
                {!product.latest && <p className="text-sm mt-1 text-accent">Chưa có phiên bản tải về</p>}
                <p className="mt-1 text-sm break-all text-muted">
                  {money(product.price)} · {product.category === "skill" ? "Skill AI" : "Tool"} · /san-pham/{product.slug}, {product.is_published ? "đang hiện" : "đang ẩn"}
                </p>
              </div>
              <button className="button" onClick={() => { setEditing(product); show(); }}>
                Sửa
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// EN: Works like Products, but each version must belong to a product.
// VI: Hoạt động giống Products, nhưng mỗi phiên bản phải thuộc một sản phẩm.
function Releases() {
  const { data: products, error: productError } = useLoad<AdminProduct[]>("/admin/products");
  const { data, error: loadError, reload } = useLoad<AdminRelease[]>("/admin/releases");
  const { error, busy, done, change } = useChange(reload);
  const [editing, setEditing] = useState<AdminRelease | null>(null);
  const { box, show } = useFormFocus();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const body = {
      product_id: Number(values.get("product_id")),
      version: values.get("version"),
      download_url: values.get("download_url"),
      notes: values.get("notes"),
      is_published: values.get("is_published") === "on",
    };
    const saved = editing
      ? await change(`/admin/releases/${editing.id}`, "PUT", body)
      : await change("/admin/releases", "POST", body);
    if (saved) {
      form.reset();
      setEditing(null);
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[22rem_1fr]">
      <div ref={box} className="self-start">
      <form key={editing?.id ?? "new"} onSubmit={submit} className="panel space-y-4">
        <h2 className="text-xl font-semibold">
          {editing ? `Sửa bản ${editing.version}` : "Thêm phiên bản"}
        </h2>
        <label className="block">
          Sản phẩm
          <select
            key={products ? "ready" : "loading"}
            className="field"
            name="product_id"
            defaultValue={editing?.product_id}
            required
          >
            {products?.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          Số phiên bản
          <input
            className="field"
            name="version"
            defaultValue={editing?.version}
            maxLength={50}
            required
          />
        </label>
        <label className="block">
          Liên kết tải
          <input
            className="field"
            name="download_url"
            type="url"
            placeholder="https://"
            defaultValue={editing?.download_url}
            required
          />
        </label>
        <label className="block">
          Ghi chú
          <textarea className="field" name="notes" rows={5} defaultValue={editing?.notes} />
        </label>
        <label className="flex min-h-11 items-center gap-3">
          <input
            className="size-5 accent-accent"
            name="is_published"
            type="checkbox"
            defaultChecked={editing?.is_published}
          />
          Hiện trên trang sản phẩm
        </label>
        <ErrorLine text={error} />
        <Saved show={done && !editing} />
        <div className="flex flex-wrap gap-3">
          <button className="button button-primary" disabled={busy}>
            Lưu phiên bản
          </button>
          {editing && (
            <button type="button" className="button" onClick={() => setEditing(null)}>
              Bỏ sửa
            </button>
          )}
        </div>
      </form>
      </div>
      <div>
        <ErrorLine text={loadError || productError} />
        {data?.length === 0 && <p className="text-muted">Chưa có phiên bản nào.</p>}
        <ul>
          {data?.map((release) => (
            <li key={release.id} className={row}>
              <div className="min-w-0">
                <p className="font-medium break-words">
                  {products?.find((product) => product.id === release.product_id)?.name}{" "}
                  {release.version}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {release.is_published ? "Đang hiện" : "Đang ẩn"}, {release.download_count} lượt
                  tải, tạo ngày {formatDate(release.created_at)}
                </p>
              </div>
              <button className="button" onClick={() => { setEditing(release); show(); }}>
                Sửa
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// EN: The administrator's own row has no lock button. The backend enforces the same rule.
// VI: Dòng của chính quản trị viên không có nút khóa. Backend cũng kiểm tra quy tắc này.
function Users({ currentId }: { currentId: number }) {
  const { data, error: loadError, reload } = useLoad<User[]>("/admin/users");
  const { error, busy, change } = useChange(reload);
  return (
    <>
      <ErrorLine text={error || loadError} />
      <ul>
        {data?.map((user) => (
          <li key={user.id} className={row}>
            <div className="min-w-0">
              <p className="font-medium break-words">{user.name}</p>
              <p className="mt-1 text-sm break-all text-muted">
                {user.email}, {user.is_admin ? "quản trị" : "người dùng"}
                {user.is_active ? "" : ", đã khóa"}
              </p>
            </div>
            {user.id !== currentId && (
              <button
                className="button"
                disabled={busy}
                onClick={() => {
                  if (user.is_active && !confirm(`Khóa tài khoản ${user.email}? Người này sẽ không đăng nhập được.`)) return;
                  change(`/admin/users/${user.id}`, "PATCH", { is_active: !user.is_active });
                }}
              >
                {user.is_active ? "Khóa" : "Mở khóa"}
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

// EN: One message with its reply. Sending a reply also marks the message as handled.
// VI: Một góp ý kèm câu trả lời. Gửi trả lời cũng đánh dấu góp ý là đã xử lý.
function FeedbackItem({ item, reload }: { item: AdminFeedback; reload: () => Promise<void> }) {
  const { error, busy, change } = useChange(reload);
  const [writing, setWriting] = useState(false);
  const url = `/admin/feedback/${item.id}`;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reply = new FormData(event.currentTarget).get("reply");
    if (await change(url, "PATCH", { reply })) setWriting(false);
  }

  return (
    <li className={row}>
      <div className="min-w-0 flex-1 basis-72">
        <p className="break-words whitespace-pre-line">{item.message}</p>
        <p className="mt-1 text-sm break-all text-muted">
          {item.user.email}, {formatDate(item.created_at)},{" "}
          {item.is_resolved ? "đã xử lý" : "đang chờ"}
        </p>
        {item.reply && !writing && (
          <div className="mt-3 rounded-md bg-panel px-4 py-3">
            <p className="text-sm font-semibold">
              Đã trả lời{item.replied_at && ` ngày ${formatDate(item.replied_at)}`}
            </p>
            <p className="mt-1 break-words whitespace-pre-line">{item.reply}</p>
          </div>
        )}
        {writing && (
          <form onSubmit={submit} className="mt-3">
            <label className="block">
              Trả lời {item.user.name}
              <textarea
                className="field"
                name="reply"
                rows={4}
                maxLength={5000}
                defaultValue={item.reply ?? ""}
                autoFocus
                required
              />
            </label>
            <div className="mt-3 flex flex-wrap gap-3">
              <button className="button button-primary" disabled={busy}>
                {busy ? "Đang gửi…" : "Gửi trả lời"}
              </button>
              <button type="button" className="button" onClick={() => setWriting(false)}>
                Bỏ
              </button>
            </div>
          </form>
        )}
        <ErrorLine text={error} />
      </div>
      {!writing && (
        <div className="flex flex-wrap gap-3">
          <button className="button" onClick={() => setWriting(true)}>
            {item.reply ? "Sửa trả lời" : "Trả lời"}
          </button>
          <button
            className="button"
            disabled={busy}
            onClick={() => change(url, "PATCH", { is_resolved: !item.is_resolved })}
          >
            {item.is_resolved ? "Mở lại" : "Đánh dấu đã xử lý"}
          </button>
        </div>
      )}
    </li>
  );
}

// EN: All feedback, waiting messages first.
// VI: Toàn bộ góp ý, góp ý đang chờ đứng trước.
function FeedbackList() {
  const { data, error, reload } = useLoad<AdminFeedback[]>("/admin/feedback");
  const items = data?.toSorted((a, b) => Number(a.is_resolved) - Number(b.is_resolved));
  return (
    <>
      <ErrorLine text={error} />
      {items?.length === 0 && <p className="text-muted">Chưa có góp ý nào.</p>}
      <ul>
        {items?.map((item) => (
          <FeedbackItem key={item.id} item={item} reload={reload} />
        ))}
      </ul>
    </>
  );
}

const sections = { orders: "Đơn hàng", products: "Sản phẩm", releases: "Phiên bản", users: "Người dùng", feedback: "Góp ý" };
type Section = keyof typeof sections;

export function Admin() {
  const [section, setSection] = useState<Section>("orders");
  return (
    <RequireUser admin>
      {(user) => (
        <div className="page">
          <h1 className="text-3xl font-semibold">Quản trị</h1>
          <div className="mt-6 mb-8 flex flex-wrap gap-2 border-b border-line">
            {(Object.keys(sections) as Section[]).map((key) => (
              <button
                key={key}
                aria-pressed={section === key}
                onClick={() => setSection(key)}
                className={`min-h-11 cursor-pointer border-b-2 px-3 ${
                  section === key ? "border-accent" : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {sections[key]}
              </button>
            ))}
          </div>
          {section === "orders" && <Orders admin />}
          {section === "products" && <Products />}
          {section === "releases" && <Releases />}
          {section === "users" && <Users currentId={user.id} />}
          {section === "feedback" && <FeedbackList />}
        </div>
      )}
    </RequireUser>
  );
}
