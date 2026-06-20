import type { Metadata } from "next";
import Link from "next/link";
import { getAllTags, getContentByTag } from "@/lib/config";
import { StoryCard } from "@/components/cards/StoryCard";
import { ItemCard } from "@/components/cards/ItemCard";
import { Section, Divider, Tag as TagPill } from "@/components/ui/index";

interface TagsPageProps {
  params: Promise<{ tag: string }>;
}

/**
 * Generate static params for all tags used across the site.
 */
export async function generateStaticParams() {
  const tags = getAllTags();
  return tags.map((tag) => ({ tag }));
}

export async function generateMetadata({ params }: TagsPageProps): Promise<Metadata> {
  const { tag } = await params;
  return {
    title: `Tag: ${tag}`,
    description: `Browse all content tagged with "${tag}"`,
  };
}

export default async function TagsPage({ params }: TagsPageProps) {
  const { tag } = await params;
  const results = getContentByTag(tag);

  const stories = results.filter((r) => r.type === "story");
  const items = results.filter((r) => r.type === "doll" || r.type === "crochet");

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <Section title={`Tagged: ${tag}`}>
        {results.length === 0 ? (
          <p className="text-center text-[var(--text-muted)] py-12 text-lg italic">
            No content tagged with &ldquo;{tag}&rdquo; yet.
          </p>
        ) : (
          <>
            {/* Stories with this tag */}
            {stories.length > 0 && (
              <div className="mb-12">
                <h3 className="font-serif text-lg mb-4 text-[var(--text-primary)]">
                  Stories ({stories.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {stories.map((story) => (
                    <StoryCard key={story.slug} story={story} />
                  ))}
                </div>
              </div>
            )}

            {/* Items with this tag */}
            {items.length > 0 && (
              <div>
                <h3 className="font-serif text-lg mb-4 text-[var(--text-primary)]">
                  Works ({items.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {items.map((item) => (
                    <ItemCard key={item.slug} item={item} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </Section>

      {/* All tags sidebar */}
      <Divider />
      <div className="text-center mt-8">
        <p className="text-sm text-[var(--text-muted)] mb-3">Browse all tags</p>
        <div className="flex flex-wrap justify-center gap-2">
          {getAllTags().map((t) => (
            <TagPill key={t} label={t} href={`/tags/${t}`} active={t === tag} />
          ))}
        </div>
      </div>

      <div className="text-center mt-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors"
        >
          ← Back home
        </Link>
      </div>
    </div>
  );
}
