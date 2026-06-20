import { getSiteConfig, getFeaturedItems, getFeaturedStories } from "@/lib/config";
import { FeaturedCard } from "@/components/cards/FeaturedCard";
import { StoryCard } from "@/components/cards/StoryCard";
import { Section } from "@/components/ui/index";

/**
 * Homepage — config-driven sections.
 * Layout order comes from config/site.yaml homepage.sections.
 * Warm, inviting, handcrafted feel — no corporate hero with CTA.
 */
export default function HomePage() {
  const config = getSiteConfig();
  const featuredItems = getFeaturedItems();
  const featuredStories = getFeaturedStories();

  return (
    <div className="max-w-6xl mx-auto px-6">
      {/* ── Hero Area ──────────────────────────────── */}
      <section className="py-16 md:py-24 text-center">
        <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-[var(--text-primary)] mb-4 tracking-tight">
          {config.site.name}
        </h1>
        <p className="text-lg md:text-xl text-[var(--text-muted)] mb-8 font-light italic">
          {config.site.tagline}
        </p>
        <p className="text-sm text-[var(--text-secondary)] max-w-lg mx-auto leading-relaxed">
          {config.site.description}
        </p>
      </section>

      {/* ── Config-Driven Sections ────────────────── */}
      {config.homepage.sections.map((section, idx) => {
        switch (section.type) {
          case "featured_items": {
            const count = section.count ?? 6;
            const display = featuredItems.slice(0, count);
            return (
              <Section key={idx} title={section.title ?? "Featured Works"}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {display.map((item) => (
                    <FeaturedCard key={item.slug} content={item} />
                  ))}
                </div>
              </Section>
            );
          }

          case "recent_stories": {
            const count = section.count ?? 3;
            const display = featuredStories.slice(0, count);
            return (
              <Section key={idx} title={section.title ?? "Latest Stories"}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {display.map((story) => (
                    <StoryCard key={story.slug} story={story} />
                  ))}
                </div>
              </Section>
            );
          }

          case "artist_note":
            return (
              <Section key={idx}>
                <div className="max-w-2xl mx-auto bg-[var(--bg-card)] rounded-[var(--radius-card)] p-8 md:p-12 shadow-[var(--shadow-card)]">
                  <p className="text-lg text-[var(--text-secondary)] leading-relaxed italic font-serif">
                    &ldquo;{section.text}&rdquo;
                  </p>
                  <p className="text-right text-sm text-[var(--text-muted)] mt-4">
                    — {config.artist.name}
                  </p>
                </div>
              </Section>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}

