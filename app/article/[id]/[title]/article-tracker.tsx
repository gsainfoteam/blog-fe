"use client";

import { flush, track } from "@/utils/analytics";
import { useEffect } from "react";

const DEPTHS = [25, 50, 75, 100];
const COMPLETED_PERCENT = 90;
// 마지막 입력(스크롤, 터치, 키 입력 등) 이후 이 시간 안에만 읽는 중으로 본다.
const IDLE_MS = 10_000;

type Props = {
  articleId: string;
  title: string;
  category?: string;
  tags: string[];
  authors: string[];
  publishedDate: string;
};

export default function ArticleTracker({
  articleId,
  title,
  category,
  tags,
  authors,
  publishedDate,
}: Props) {
  const tagsKey = tags.join(",");
  const authorsKey = authors.join(",");

  useEffect(() => {
    track("Article Viewed", {
      path: window.location.pathname,
      article_id: articleId,
      article_title: title,
      category,
      tags: tagsKey ? tagsKey.split(",") : [],
      authors: authorsKey ? authorsKey.split(",") : [],
      published_date: publishedDate,
    });
  }, [articleId, title, category, tagsKey, authorsKey, publishedDate]);

  useEffect(() => {
    const sent = new Set<number>();
    let maxPercent = 0;
    let activeSeconds = 0;
    let lastActivity = Date.now();
    let reportedPercent = -1;

    const markActive = () => {
      lastActivity = Date.now();
    };

    const check = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const percent =
        scrollable <= 0 ? 100 : (window.scrollY / scrollable) * 100;
      maxPercent = Math.max(maxPercent, percent);
      for (const depth of DEPTHS) {
        if (percent >= depth && !sent.has(depth)) {
          sent.add(depth);
          track("Article Scroll Depth", {
            article_id: articleId,
            article_title: title,
            depth,
          });
        }
      }
    };

    const onScroll = () => {
      markActive();
      check();
    };

    // 탭이 보이고 최근에 입력이 있었던 시간만 읽은 시간으로 센다.
    const interval = setInterval(() => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastActivity < IDLE_MS
      ) {
        activeSeconds += 1;
      }
    }, 1000);

    // 이탈(탭 전환, 닫기, 라우트 이동) 시 구간별 요약을 보낸다.
    // active_seconds는 구간마다 초기화하므로 합산하면 총 시간이 된다.
    const report = () => {
      const rounded = Math.round(maxPercent);
      if (activeSeconds === 0 && rounded === reportedPercent) return;
      reportedPercent = rounded;
      track("Article Read Summary", {
        article_id: articleId,
        article_title: title,
        max_depth_percent: rounded,
        active_seconds: activeSeconds,
        completed: maxPercent >= COMPLETED_PERCENT,
      });
      activeSeconds = 0;
      flush();
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") report();
      else markActive();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    for (const type of ["pointerdown", "keydown", "touchstart"]) {
      window.addEventListener(type, markActive, { passive: true });
    }
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", report);
    // 노션 본문이 렌더된 뒤 높이가 확정되도록 한 틱 늦춰 확인한다.
    const timer = setTimeout(check, 1000);

    return () => {
      window.removeEventListener("scroll", onScroll);
      for (const type of ["pointerdown", "keydown", "touchstart"]) {
        window.removeEventListener(type, markActive);
      }
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", report);
      clearInterval(interval);
      clearTimeout(timer);
      report();
    };
  }, [articleId, title]);

  return null;
}
