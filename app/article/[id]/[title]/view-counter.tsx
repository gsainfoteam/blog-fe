"use client";

import { getViewsUrl } from "@/utils/views";
import { useEffect, useState } from "react";

// 같은 세션에서는 글당 한 번만 조회수를 올리고, 이후에는 현재 값만 읽는다.
export default function ViewCounter({ articleId }: { articleId: string }) {
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    const url = getViewsUrl(articleId);
    if (!url) return;
    const key = `viewed:${articleId}`;
    let counted = false;
    try {
      counted = sessionStorage.getItem(key) !== null;
    } catch {}

    fetch(url, { method: counted ? "GET" : "POST" })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: { views: number }) => {
        setViews(data.views);
        if (!counted) {
          try {
            sessionStorage.setItem(key, "1");
          } catch {}
        }
      })
      .catch(() => {});
  }, [articleId]);

  if (views === null) return null;
  return <div>조회: {views.toLocaleString()}</div>;
}
