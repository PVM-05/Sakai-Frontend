"use client";

import { useCallback, useEffect, useState } from "react";
import { api, errorText } from "./api";

/** Tải dữ liệu khi mở trang. Gọi reload sau khi thêm hoặc sửa. */
export function useLoad<T>(path: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");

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
    let active = true;
    api<T>(path)
      .then((result) => {
        if (!active) return;
        setData(result);
        setError("");
      })
      .catch((reason) => active && setError(errorText(reason)));
    return () => {
      active = false;
    };
  }, [path]);

  return { data, error, reload };
}
