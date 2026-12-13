"use client";

import { track } from "@/utils/analytics";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// 글 상세(/article/...)는 ArticleTracker가 메타데이터와 함께 따로 추적한다.
export default function AmplitudeTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/article/")) return;
    track("Page Viewed", { path: pathname });
  }, [pathname]);

  return null;
}
