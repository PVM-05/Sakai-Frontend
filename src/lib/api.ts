// EN: The only place that calls the backend. The types mirror the output schemas in
// Sakai-Backend (app/schemas.py).
// VI: Nơi duy nhất gọi backend. Các kiểu dữ liệu tương ứng với lớp đầu ra trong Sakai-Backend
// (app/schemas.py).
export type User = {
  id: number;
  email: string;
  name: string;
  is_admin: boolean;
  is_active: boolean;
  created_at: string;
};

export type Release = { id: number; version: string; notes: string; created_at: string };

export type Product = {
  showcase: import("./showcase").Showcase;
  id: number;
  slug: string;
  category: "skill" | "tool";
  price: number;
  name: string;
  summary: string;
  image_path: string | null;
  latest: Release | null;
};

export type ProductDetail = Product & { description: string; releases: Release[] };

export type AdminProduct = Product & { description: string; is_published: boolean };

export type AdminRelease = Release & {
  product_id: number;
  download_url: string;
  is_published: boolean;
  download_count: number;
};

export const orderStatuses = {
  pending: "Chờ thanh toán",
  paid: "Đã thanh toán",
  cancelled: "Đã hủy",
};

export type Order = {
  id: number;
  code: string;
  price: number;
  product: Product;
  status: keyof typeof orderStatuses;
  created_at: string;
  payment: { bank: string; account: string; holder: string } | null;
  // EN: Only in the administrator's list.
  // VI: Chỉ có trong danh sách của quản trị.
  email?: string;
};

export type Feedback = {
  id: number;
  message: string;
  reply: string | null;
  replied_at: string | null;
  is_resolved: boolean;
  created_at: string;
};

export type AdminFeedback = Feedback & { user: User };

// EN: Keeps the HTTP status next to the message, so callers can tell "not logged in" (401)
// from other errors.
// VI: Giữ mã HTTP cùng thông báo để nơi gọi phân biệt được "chưa đăng nhập" (401) với lỗi
// khác.
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const UNREACHABLE = "Không kết nối được máy chủ. Hãy thử lại sau.";

// EN: Sends one request and returns the parsed data. Every failure becomes an ApiError with a
// message ready to display.
// VI: Gửi một yêu cầu và trả về dữ liệu đã đọc. Mọi lỗi đều thành ApiError với thông báo hiển
// thị được ngay.
let refreshing: Promise<boolean> | null = null;

function refreshSession(): Promise<boolean> {
  if (!refreshing) {
    refreshing = (async () => {
      try {
        const response = await fetch("/api/auth/refresh", { method: "POST" });
        return response.ok;
      } catch {
        return false;
      } finally {
        refreshing = null;
      }
    })();
  }
  return refreshing;
}

async function request<T>(path: string, method: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(UNREACHABLE, 0);
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = typeof data?.detail === "string" ? data.detail : UNREACHABLE;
    throw new ApiError(detail, response.status);
  }
  return data as T;
}

// EN: Sends one request. On 401 it refreshes the session once and retries, except for
// the auth endpoints themselves: a wrong password must stay an error, not a refresh.
// VI: Gửi một yêu cầu. Gặp 401 thì làm mới phiên một lần rồi thử lại, trừ chính các
// endpoint auth: sai mật khẩu phải là lỗi, không phải cớ để làm mới phiên.
export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  try {
    return await request<T>(path, method, body);
  } catch (reason) {
    const canRefresh =
      reason instanceof ApiError &&
      reason.status === 401 &&
      !["/auth/login", "/auth/register", "/auth/refresh"].includes(path);
    if (canRefresh && (await refreshSession())) {
      return request<T>(path, method, body);
    }
    throw reason;
  }
}

export function errorText(error: unknown): string {
  return error instanceof Error ? error.message : UNREACHABLE;
}

export function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("vi-VN");
}

// EN: The currency symbol comes from the browser, so it cannot be damaged by file encoding.
// VI: Ký hiệu tiền do trình duyệt tạo, nên không bị hỏng khi tệp lưu sai bảng mã.
export function money(price: number): string {
  if (!price) return "Miễn phí";
  return price.toLocaleString("vi-VN", { style: "currency", currency: "VND" });
}
