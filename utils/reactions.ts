export const reactions = [
  { type: "like", emoji: "👍", label: "좋아요" },
  { type: "love", emoji: "❤️", label: "최고예요" },
  { type: "fire", emoji: "🔥", label: "유익해요" },
  { type: "clap", emoji: "👏", label: "응원해요" },
] as const;

export type ReactionType = (typeof reactions)[number]["type"];
export type ReactionCounts = Record<ReactionType, number>;

export const reactionTypes = reactions.map((r) => r.type) as ReactionType[];

export function isReactionType(value: unknown): value is ReactionType {
  return reactionTypes.includes(value as ReactionType);
}

export function emptyCounts(): ReactionCounts {
  return Object.fromEntries(reactionTypes.map((t) => [t, 0])) as ReactionCounts;
}

const apiBase = process.env.NEXT_PUBLIC_BLOG_API_URL?.replace(/\/+$/, "");

export function getReactionsUrl(articleId: string): string | null {
  return apiBase ? `${apiBase}/articles/${articleId}/reactions` : null;
}
