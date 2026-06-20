/**
 * SpecsBlock — Key-value specification table rendered as a warm <dl>.
 * Each row has a key (label) and value. Styled with the artisanal palette.
 */
import type { SpecsBlockData } from "@/lib/blocks";

interface SpecsBlockProps {
  data: SpecsBlockData;
}

export function SpecsBlock({ data }: SpecsBlockProps) {
  if (!data.rows || data.rows.length === 0) {
    return (
      <div className="rounded-[var(--radius-card)] border-2 border-dashed border-[var(--border-color)] p-12 text-center text-[var(--text-secondary)]">
        No specifications added yet.
      </div>
    );
  }

  return (
    <dl className="divide-y divide-[var(--border-color)] rounded-[var(--radius-card)] border border-[var(--border-color)] bg-[var(--bg-card)] overflow-hidden">
      {data.rows.map((row, i) => (
        <div key={i} className="flex flex-col sm:flex-row gap-1 px-6 py-4 hover:bg-[var(--color-cream)]/50 transition-colors">
          <dt className="text-sm font-semibold text-[var(--text-primary)] sm:w-1/3 shrink-0">
            {row.key}
          </dt>
          <dd className="text-sm text-[var(--text-secondary)] sm:w-2/3">
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
