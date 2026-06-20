import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getCrochetItems, getItemBySlug } from "@/lib/config";
import { Tag, Badge, Section, Divider } from "@/components/ui/index";
import { ImageGallery } from "@/components/gallery/ImageGallery";
import { ItemCard } from "@/components/cards/ItemCard";
import { formatPrice } from "@/lib/utils";
import type { CrochetItem } from "@/lib/content";

interface CrochetPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getCrochetItems().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: CrochetPageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = getItemBySlug(slug);
  if (!item || item.type !== "crochet") return { title: "Item Not Found" };

  return {
    title: item.title,
    description: item.description,
    openGraph: {
      title: item.title,
      description: item.description,
      images: item.images.map((i) => i.src),
    },
  };
}

export default async function CrochetPage({ params }: CrochetPageProps) {
  const { slug } = await params;
  const item = getItemBySlug(slug) as CrochetItem | undefined;
  if (!item || item.type !== "crochet") notFound();

  const allItems = getCrochetItems();
  const related = allItems
    .filter((i) => i.slug !== item.slug)
    .slice(0, 3);

  return (
    <article className="max-w-6xl mx-auto px-6 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Gallery */}
        <div className="lg:col-span-3">
          <ImageGallery images={item.images} />
        </div>

        {/* Details */}
        <div className="lg:col-span-2">
          <header className="mb-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <Badge variant={item.sold ? "sold" : "featured"} />
              {item.pattern_difficulty && (
                <span className="text-sm text-[var(--text-muted)]">{item.pattern_difficulty}</span>
              )}
            </div>
            <h1 className="font-serif text-3xl text-[var(--text-primary)] mb-3">{item.title}</h1>

            {item.price !== undefined && (
              <p className="text-2xl font-serif text-[var(--accent)] mb-4">
                {formatPrice(item.price)}
                {item.sold && (
                  <span className="text-lg text-[var(--text-muted)] line-through ml-3">
                    {formatPrice(item.price)}
                  </span>
                )}
              </p>
            )}

            <p className="text-[var(--text-secondary)] leading-relaxed">{item.description}</p>
          </header>

          <Divider />

          {/* Specs */}
          <dl className="space-y-3 mb-6">
            {item.dimensions && (
              <div className="flex justify-between">
                <dt className="text-sm text-[var(--text-muted)]">Dimensions</dt>
                <dd className="text-sm text-[var(--text-primary)]">{item.dimensions}</dd>
              </div>
            )}
            {item.yarn_weight && (
              <div className="flex justify-between">
                <dt className="text-sm text-[var(--text-muted)]">Yarn Weight</dt>
                <dd className="text-sm text-[var(--text-primary)]">{item.yarn_weight}</dd>
              </div>
            )}
            {item.hook_size && (
              <div className="flex justify-between">
                <dt className="text-sm text-[var(--text-muted)]">Hook Size</dt>
                <dd className="text-sm text-[var(--text-primary)]">{item.hook_size}</dd>
              </div>
            )}
          </dl>

          {/* Materials */}
          {item.materials && item.materials.length > 0 && (
            <>
              <h3 className="font-serif text-sm mb-2 text-[var(--text-muted)] uppercase tracking-widest">Materials</h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {item.materials.map((m) => (
                  <span key={m} className="text-xs px-2 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)]">
                    {m}
                  </span>
                ))}
              </div>
            </>
          )}

          {/* Techniques */}
          {item.techniques && item.techniques.length > 0 && (
            <>
              <h3 className="font-serif text-sm mb-2 text-[var(--text-muted)] uppercase tracking-widest">Techniques</h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {item.techniques.map((t) => (
                  <span key={t} className="text-xs px-2 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)]">
                    {t}
                  </span>
                ))}
              </div>
            </>
          )}

          {/* Care */}
          {item.care_instructions && (
            <>
              <h3 className="font-serif text-sm mb-2 text-[var(--text-muted)] uppercase tracking-widest">Care Instructions</h3>
              <p className="text-sm text-[var(--text-secondary)] mb-6 leading-relaxed">
                {item.care_instructions}
              </p>
            </>
          )}

          {/* Tags */}
          {item.tags && item.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {item.tags.map((tag) => (
                <Tag key={tag} label={tag} href={`/tags/${tag}`} />
              ))}
            </div>
          )}

          {item.sold && (
            <p className="text-sm text-[var(--text-muted)] italic text-center mt-4">
              This piece has found its home.
            </p>
          )}
        </div>
      </div>

      <Divider />

      {related.length > 0 && (
        <Section title="More crochet">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((r) => (
              <ItemCard key={r.slug} item={r} />
            ))}
          </div>
        </Section>
      )}

      <div className="text-center mt-8">
        <Link
          href="/crochet"
          className="inline-flex items-center gap-2 text-sm text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors"
        >
          ← Back to all crochet
        </Link>
      </div>
    </article>
  );
}
