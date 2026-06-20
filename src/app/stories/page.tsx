import type { Metadata } from "next";
import { getAllStories } from "@/lib/config";
import { StoryCard } from "@/components/cards/StoryCard";
import { Section } from "@/components/ui/index";

/**
 * Stories listing page — grid of all published children's stories.
 */
export const metadata: Metadata = {
  title: "Stories",
  description: "Original children's stories — gentle tales filled with wonder and kindness.",
};

export default function StoriesPage() {
  const stories = getAllStories();

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <Section title="Stories" subtitle="Gentle tales for little readers">
        {stories.length === 0 ? (
          <p className="text-center text-[var(--text-muted)] py-12 text-lg italic">
            Stories are being written... come back soon.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {stories.map((story) => (
              <StoryCard key={story.slug} story={story} />
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
