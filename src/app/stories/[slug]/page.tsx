import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getAllStories, getStoryBySlug } from "@/lib/config";
import { Tag, Badge, Section, Divider } from "@/components/ui/index";
import { StoryCard } from "@/components/cards/StoryCard";
import { formatDate } from "@/lib/utils";

interface StoryPageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Generate static paths for all published stories at build time.
 */
export async function generateStaticParams() {
  const stories = getAllStories();
  return stories.map((story) => ({ slug: story.slug }));
}

/**
 * Dynamic metadata per story for SEO.
 */
export async function generateMetadata({ params }: StoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const story = getStoryBySlug(slug);
  if (!story) return { title: "Story Not Found" };

  return {
    title: story.title,
    description: story.summary,
    openGraph: {
      title: story.title,
      description: story.summary,
      images: [story.hero_image],
    },
  };
}

/**
 * Individual story detail page — hero image, typography-first layout,
 * age badge, tags, published date, and related stories.
 */
export default async function StoryPage({ params }: StoryPageProps) {
  const { slug } = await params;
  const story = getStoryBySlug(slug);
  if (!story) notFound();

  const allStories = getAllStories();
  const related = allStories
    .filter((s) => s.slug !== story.slug && s.tags.some((t) => story.tags.includes(t)))
    .slice(0, 3);

  return (
    <article className="max-w-4xl mx-auto px-6 py-12">
      {/* Hero image */}
      <div className="aspect-[2/1] relative rounded-[var(--radius-card)] overflow-hidden bg-[var(--color-sage-light)] mb-8">
        <Image
          src={story.hero_image}
          alt={story.title}
          fill
          sizes="(max-width: 768px) 100vw, 800px"
          className="object-cover"
          priority
        />
      </div>

      {/* Header */}
      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <Badge variant="featured" />
          <span className="text-sm text-[var(--text-muted)]">
            Ages {story.age_range[0]}–{story.age_range[1]}
          </span>
          <span className="text-sm text-[var(--text-muted)]">·</span>
          <span className="text-sm text-[var(--text-muted)]">
            {formatDate(story.published_date)}
          </span>
        </div>

        <h1 className="font-serif text-3xl md:text-4xl text-[var(--text-primary)] mb-4">
          {story.title}
        </h1>

        <p className="text-lg text-[var(--text-secondary)] leading-relaxed max-w-prose italic">
          {story.summary}
        </p>
      </header>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-8">
        {story.tags.map((tag) => (
          <Tag key={tag} label={tag} href={`/tags/${tag}`} />
        ))}
      </div>

      <Divider />

      {/* Story content (MDX) */}
      <div className="prose max-w-none mb-12">
        <p className="text-[var(--text-secondary)] italic text-center">
          [Story content loads from {story.content_mdx}]
        </p>
        <p className="text-[var(--text-primary)] leading-relaxed">
          This is where the full story text and illustrations appear, rendered from the MDX file.
          The MDX content is compiled on the server and delivered as rich HTML with
          embedded illustrations, pull quotes, and chapter breaks.
        </p>
        <p className="text-[var(--text-primary)] leading-relaxed">
          Each story page is a typography-first experience — comfortable reading measure,
          generous line height, serif typeface, and soft background. The illustrations
          are placed inline with the text, not in a separate gallery.
        </p>
      </div>

      <Divider />

      {/* Related stories */}
      {related.length > 0 && (
        <Section title="You might also enjoy">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((s) => (
              <StoryCard key={s.slug} story={s} />
            ))}
          </div>
        </Section>
      )}

      {/* Back link */}
      <div className="text-center mt-8">
        <Link
          href="/stories"
          className="inline-flex items-center gap-2 text-sm text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors"
        >
          ← Back to all stories
        </Link>
      </div>
    </article>
  );
}
