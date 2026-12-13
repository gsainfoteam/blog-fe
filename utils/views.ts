const apiBase = process.env.NEXT_PUBLIC_BLOG_API_URL?.replace(/\/+$/, "");

export function getViewsUrl(articleId: string): string | null {
  return apiBase ? `${apiBase}/articles/${articleId}/views` : null;
}
