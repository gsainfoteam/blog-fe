import * as amplitude from "@amplitude/analytics-browser";

const apiKey = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY;
let initialized = false;

function init() {
  if (!apiKey || typeof window === "undefined") return false;
  if (!initialized) {
    amplitude.init(apiKey, {
      // 페이지를 떠나는 순간의 이벤트(Article Read Summary)가 유실되지 않도록 한다.
      transport: "beacon",
      // 라우트 변경은 AmplitudeTracker/ArticleTracker에서 직접 추적한다.
      defaultTracking: { pageViews: false, sessions: true },
    });
    initialized = true;
  }
  return true;
}

export type AnalyticsEvent =
  | { name: "Page Viewed"; props: { path: string } }
  | {
      name: "Article Viewed";
      props: {
        path: string;
        article_id: string;
        article_title: string;
        category?: string;
        tags: string[];
        authors: string[];
        published_date: string;
      };
    }
  | {
      name: "Article Scroll Depth";
      props: { article_id: string; article_title: string; depth: number };
    }
  | {
      name: "Article Read Summary";
      props: {
        article_id: string;
        article_title: string;
        max_depth_percent: number;
        active_seconds: number;
        completed: boolean;
      };
    }
  | {
      name: "Article Shared";
      props: { article_id: string; method: "copy_link" };
    }
  | {
      name: "Application Link Clicked";
      props: { location: "navbar" | "article"; article_id?: string };
    }
  | {
      name: "Article Card Clicked";
      props: { article_id: string; article_title: string; tags: string[] };
    }
  | { name: "Category Selected"; props: { category: string } }
  | { name: "Tag Selected"; props: { tag: string; category: string } };

export function track<E extends AnalyticsEvent>(
  name: E["name"],
  props: E["props"],
) {
  if (!init()) return;
  amplitude.track(name, props);
}

export function flush() {
  if (initialized) amplitude.flush();
}
