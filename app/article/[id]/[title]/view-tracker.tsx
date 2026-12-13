"use client";

import { getViewsUrl } from "@/utils/views";
import { useEffect } from "react";

// 같은 세션에서는 글당 한 번만 조회수를 집계한다. 화면에는 표시하지 않는다.
export default function ViewTracker({ articleId }: { articleId: string }) {
  useEffect(() => {
    const url = getViewsUrl(articleId);
    if (!url) return;
    const key = `viewed:${articleId}`;
    try {
      if (sessionStorage.getItem(key) !== null) return;
    } catch {}

    fetch(url, { method: "POST", keepalive: true })
      .then((res) => {
        if (!res.ok) return;
        try {
          sessionStorage.setItem(key, "1");
        } catch {}
      })
      .catch(() => {});
  }, [articleId]);

  return null;
}
