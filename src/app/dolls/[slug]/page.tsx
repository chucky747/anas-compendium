import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getDolls, getItemBySlug } from "@/lib/config";
import { Tag, Badge, Section, Divider } from "@/components/ui/index";
import { ImageGallery } from "@/components/gallery/ImageGallery";
import { ItemCard } from "@/components/cards/ItemCard";
import { formatPrice } from "@/lib/utils";
import type { DollItem } from "@/lib/content";

interface DollPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getDolls().map((doll) => ({ slug: doll.slug }));
}

export async function generateMetadata({ params }: DollPageProps): Promise<Metadata> {
  const { slug } = await params;
  const doll = getItemBySlug(slug);
  if (!doll || doll.type !== "doll") return { title: "Doll Not Found" };

  return {
    title: doll.title,
    description: doll.description,
    openGraph: {
      title: doll.title,
      description: doll.description,
      images: doll.images.map((i) => i.src),
    },
  };
}

export default async function DollPage({ params }: DollPageProps) {
  const { slug } = await params;
  const doll = getItemBySlug(slug) as DollItem | undefined;
  if (!doll || doll.type !== "doll") notFound();

  const allDolls = getDolls();
  const related = allDolls
    .filter((d) => d.slug !== doll.slug)
    .slice(0, 3);

  return (
    <article className="max-w-6xl mx-auto px-6 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Gallery */}
        <div className="lg:col-span-3">
          <ImageGallery images={doll.images} />
        </div>

        {/* Details */}
        <div className="lg:col-span-2">
          <header className="mb-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <Badge variant={doll.sold ? "sold" : "featured"} />
              {doll.category && (
                <span className="text-sm text-[var(--text-muted)]">{doll.category}</span>
              )}
            </div>
            <h1 className="font-serif text-3xl text-[var(--text-primary)] mb-3">{doll.title}</h1>

            {/* Price */}
            {doll.price !== undefined && (
              <p className="text-2xl font-serif text-[var(--accent)] mb-4">
                {formatPrice(doll.price)}
                {doll.sold && (
                  <span className="text-lg text-[var(--text-muted)] line-through ml-3">
                    {formatPrice(doll.price)}
                  </span>
                )}
              </p>
            )}

            <p className="text-[var(--text-secondary)] leading-relaxed">{doll.description}</p>
          </header>

          <Divider />

          {/* Specs */}
          <dl className="space-y-3 mb-6">
            {doll.height_cm && (
              <div className="flex justify-between">
                <dt className="text-sm text-[var(--text-muted)]">Height</dt>
                <dd className="text-sm text-[var(--text-primary)]">{doll.height_cm} cm</dd>
              </div>
            )}
            {doll.weight_g && (
              <div className="flex justify-between">
                <dt className="text-sm text-[var(--text-muted)]">Weight</dt>
                <dd className="text-sm text-[var(--text-primary)]">{doll.weight_g} g</dd>
              </div>
            )}
          </dl>

          {/* Materials */}
          {doll.materials && doll.materials.length > 0 && (
            <>
              <h3 className="font-serif text-sm mb-2 text-[var(--text-muted)] uppercase tracking-widest">Materials</h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {doll.materials.map((m) => (
                  <span key={m} className="text-xs px-2 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)]">
                    {m}
                  </span>
                ))}
              </div>
            </>
          )}

          {/* Techniques */}
          {doll.techniques && doll.techniques.length > 0 && (
            <>
              <h3 className="font-serif text-sm mb-2 text-[var(--text-muted)] uppercase tracking-widest">Techniques</h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {doll.techniques.map((t) => (
                  <span key={t} className="text-xs px-2 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)]">
                    {t}
                  </span>
                ))}
              </div>
            </>
          )}

          {/* Care */}
          {doll.care_instructions && (
            <>
              <h3 className="font-serif text-sm mb-2 text-[var(--text-muted)] uppercase tracking-widest">Care Instructions</h3>
              <p className="text-sm text-[var(--text-secondary)] mb-6 leading-relaxed">
                {doll.care_instructions}
              </p>
            </>
          )}

          {/* Tags */}
          {doll.tags && doll.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {doll.tags.map((tag) => (
                <Tag key={tag} label={tag} href={`/tags/${tag}`} />
              ))}
            </div>
          )}

          {/* Sold notice */}
          {doll.sold && (
            <p className="text-sm text-[var(--text-muted)] italic text-center mt-4">
              This piece has found its home.
            </p>
          )}
        </div>
      </div>

      <Divider />

      {/* Related */}
      {related.length > 0 && (
        <Section title="More dolls">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((item) => (
              <ItemCard key={item.slug} item={item} />
            ))}
          </div>
        </Section>
      )}

      <div className="text-center mt-8">
        <Link
          href="/dolls"
          className="inline-flex items-center gap-2 text-sm text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors"
        >
          ← Back to all dolls
        </Link>
      </div>
    </article>
  );
}
