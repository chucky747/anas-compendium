/**
 * TagsBlock — Displays a row of Tag pill components.
 * Tags are clickable if an href is provided, otherwise plain spans.
 */
import { Tag } from "@/components/ui";
import type { TagsBlockData } from "@/lib/blocks";

interface TagsBlockProps {
  data: TagsBlockData;
}

export function TagsBlock({ data }: TagsBlockProps) {
  if (!data.items || data.items.length === 0) {
    return (
      <div className="rounded-[var(--radius-card)] border-2 border-dashed border-[var(--border-color)] p-12 text-center text-[var(--text-secondary)]">
        No tags added yet.
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {data.items.map((tag, i) => (
        <Tag key={i} label={tag} />
      ))}
    </div>
  );
}
