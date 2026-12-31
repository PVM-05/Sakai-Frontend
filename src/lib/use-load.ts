// EN: React hook that loads data and tracks errors, shared by all pages.
// VI: Hook của React để tải dữ liệu và theo dõi lỗi, dùng chung cho mọi trang.
"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError, errorText } from "./api";

// EN: Loads data when the page opens. Call reload after adding or editing.
/** Tải dữ liệu khi mở trang. Gọi reload sau khi thêm hoặc sửa. */
export function useLoad<T>(path: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  // EN: True when the address does not exist (404) or is malformed (422), where trying again is pointless.
  // VI: Đúng khi địa chỉ không tồn tại (404) hoặc sai định dạng (422), thử lại cũng vô ích.
  const [missing, setMissing] = useState(false);

  const reload = useCallback(async () => {
    try {
      const result = await api<T>(path);
      setData(result);
      setError("");
    } catch (reason) {
      setError(errorText(reason));
    }
  }, [path]);

  useEffect(() => {
    // EN: Ignores a late response when the user has already left the page.
    // VI: Bỏ qua phản hồi đến muộn khi người dùng đã rời trang.
    let active = true;
    api<T>(path)
      .then((result) => {
        if (!active) return;
        setData(result);
        setError("");
      })
      .catch((reason) => {
        if (!active) return;
        setError(errorText(reason));
        setMissing(reason instanceof ApiError && [404, 422].includes(reason.status));
      });
    return () => {
      active = false;
    };
  }, [path]);

  return { data, error, missing, reload };
}
