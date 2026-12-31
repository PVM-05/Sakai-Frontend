"use client";
import { ArrowDownToLine } from "lucide-react";
import { useState } from "react";
import { api, errorText, type Release } from "@/lib/api";

// EN: Goes through the backend, which counts the download and checks the order of a paid
// product. Following a link does not renew an expired session the way api() does, so paid
// downloads renew it first.
// VI: Đi qua backend, nơi đếm lượt tải và kiểm tra đơn của sản phẩm trả phí. Mở liên kết không
// tự làm mới phiên đã hết hạn như api(), nên với sản phẩm trả phí cần làm mới trước.
export function Download({
  release,
  paid = false,
  label = "Tải về",
  primary = true,
}: {
  release: Release | null;
  paid?: boolean;
  label?: string;
  primary?: boolean;
}) {
  const [error, setError] = useState("");
  const look = "button gap-2" + (primary ? " button-primary" : "");
  if (!release) {
    return (
      <button className={look} disabled>
        Sắp phát hành
      </button>
    );
  }
  const url = `/api/releases/${release.id}/download`;
  async function open(event: React.MouseEvent) {
    event.preventDefault();
    setError("");
    try {
      await api("/auth/me");
      // EN: This is a file from the backend, not a page of this website.
      // VI: Đây là tệp từ backend, không phải trang của website này.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      location.href = url;
    } catch (reason) {
      setError(errorText(reason));
    }
  }
  return (
    <>
      <a className={look} href={url} onClick={paid ? open : undefined}>
        <ArrowDownToLine size={17} aria-hidden="true" />
        {label}
      </a>
      {error && (
        <p role="alert" className="text-bad">
          {error}
        </p>
      )}
    </>
  );
}
