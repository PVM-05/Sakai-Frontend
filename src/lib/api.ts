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
  id: number;
  slug: string;
  name: string;
  summary: string;
  image_path: string | null;
};

export type ProductDetail = Product & { description: string; releases: Release[] };

export type AdminProduct = Product & { description: string; is_published: boolean };

export type AdminRelease = Release & {
  product_id: number;
  download_url: string;
  is_published: boolean;
  download_count: number;
};

export type Feedback = {
  id: number;
  message: string;
  is_resolved: boolean;
  created_at: string;
};

export type AdminFeedback = Feedback & { user: User };

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const UNREACHABLE = "Không kết nối được máy chủ. Hãy thử lại sau.";

export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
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

export function errorText(error: unknown): string {
  return error instanceof Error ? error.message : UNREACHABLE;
}

export function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("vi-VN");
}
