/**
 * CardsBlock — Grid of story or item cards fetched by ID.
 * Async server component that uses cached content loaders.
 */
import { getAllStories, getAllItems } from "@/lib/config";
import { StoryCard } from "@/components/cards/StoryCard";
import { ItemCard } from "@/components/cards/ItemCard";
import type { CardsBlockData } from "@/lib/blocks";

interface CardsBlockProps {
  data: CardsBlockData;
}

export async function CardsBlock({ data }: CardsBlockProps) {
  if (!data.ids || data.ids.length === 0) {
    return (
      <div className="rounded-[var(--radius-card)] border-2 border-dashed border-[var(--border-color)] p-12 text-center text-[var(--text-secondary)]">
        Select stories or items to display here.
      </div>
    );
  }

  const idSet = new Set(data.ids);

  if (data.type === "stories") {
    const all = getAllStories();
    const rows = all.filter((s) => idSet.has(s.id));

    if (rows.length === 0) {
      return (
        <p className="text-center text-[var(--text-secondary)] py-8">
          No matching stories found.
        </p>
      );
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {rows.map((story) => (
          <StoryCard key={story.id} story={story} />
        ))}
      </div>
    );
  }

  // Items (dolls + crochet)
  const all = getAllItems();
  const rows = all.filter((item) => idSet.has(item.id));

  if (rows.length === 0) {
    return (
      <p className="text-center text-[var(--text-secondary)] py-8">
        No matching items found.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {rows.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </div>
  );
}
