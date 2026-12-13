"use client";

import {
  ReactionCounts,
  ReactionType,
  emptyCounts,
  getReactionsUrl,
  reactions,
} from "@/utils/reactions";
import { useEffect, useState } from "react";

const storageKey = (articleId: string) => `reactions:${articleId}`;

function loadReacted(articleId: string): ReactionType[] {
  try {
    const raw = localStorage.getItem(storageKey(articleId));
    return raw ? (JSON.parse(raw) as ReactionType[]) : [];
  } catch {
    return [];
  }
}

export default function ReactionBar({ articleId }: { articleId: string }) {
  const [counts, setCounts] = useState<ReactionCounts>(emptyCounts);
  const [reacted, setReacted] = useState<ReactionType[]>([]);
  const url = getReactionsUrl(articleId);
  const [available, setAvailable] = useState(url !== null);

  useEffect(() => {
    if (!url) return;
    setReacted(loadReacted(articleId));
    fetch(url)
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: ReactionCounts) => setCounts({ ...emptyCounts(), ...data }))
      .catch(() => setAvailable(false));
  }, [articleId, url]);

  const toggle = async (type: ReactionType) => {
    if (!url) return;
    const active = reacted.includes(type);
    const delta = active ? -1 : 1;
    const nextReacted = active
      ? reacted.filter((t) => t !== type)
      : [...reacted, type];

    setReacted(nextReacted);
    setCounts((prev) => ({ ...prev, [type]: Math.max(0, prev[type] + delta) }));

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, delta }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setCounts(await res.json());
      localStorage.setItem(storageKey(articleId), JSON.stringify(nextReacted));
    } catch {
      setReacted(reacted);
      setCounts((prev) => ({
        ...prev,
        [type]: Math.max(0, prev[type] - delta),
      }));
    }
  };

  if (!available) return null;

  return (
    <div className="mb-6 flex flex-wrap justify-center gap-2">
      {reactions.map(({ type, emoji, label }) => {
        const active = reacted.includes(type);
        return (
          <button
            key={type}
            type="button"
            aria-pressed={active}
            aria-label={label}
            title={label}
            onClick={() => toggle(type)}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
              active
                ? "border-[#FF4500] bg-[#FF4500]/10 text-[#FF4500]"
                : "border-gray-300 hover:border-[#FF4500]"
            }`}
          >
            <span>{emoji}</span>
            <span>{counts[type]}</span>
          </button>
        );
      })}
    </div>
  );
}
