/**
 * CardsBlockPreview — Client-side fallback for CardsBlock in the live editor.
 *
 * Unlike CardsBlock (async server component that fetches from DB),
 * this renders placeholder cards directly from the block's config data
 * without any database queries — so it works inside client components.
 */
"use client";

import type { CardsBlockData } from "@/lib/blocks";

interface CardsBlockPreviewProps {
  data: CardsBlockData;
}

/** Simple card skeleton shown in the live editor preview. */
export function CardsBlockPreview({ data }: CardsBlockPreviewProps) {
  if (!data.ids || data.ids.length === 0) {
    return (
      <div className="rounded-[var(--radius-card)] border-2 border-dashed border-[var(--border-color)] p-12 text-center text-[var(--text-secondary)]">
        <p>Select stories or items to display here.</p>
        <p className="text-xs mt-1">
          ({data.type === "stories" ? "Stories" : "Items"} — {data.ids.length} selected)
        </p>
      </div>
    );
  }

  const label = data.type === "stories" ? "Story" : "Item";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {data.ids.map((id) => (
        <div
          key={id}
          className="rounded-[var(--radius-card)] border border-[var(--border-color)] bg-[var(--bg-card)] p-6 shadow-sm"
        >
          {/* Placeholder thumbnail */}
          <div className="aspect-square rounded-md bg-[var(--border-color)] mb-4 flex items-center justify-center">
            <span className="text-[var(--text-muted)] text-sm">{label}</span>
          </div>
          {/* Placeholder title */}
          <div className="h-4 bg-[var(--border-color)] rounded w-2/3 mb-2" />
          <div className="h-3 bg-[var(--border-color)] rounded w-full" />
          <p className="text-[10px] text-[var(--text-muted)] mt-3">
            ID: {id}
          </p>
        </div>
      ))}
    </div>
  );
}
