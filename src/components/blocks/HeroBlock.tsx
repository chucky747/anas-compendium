/**
 * HeroBlock — Full-width hero image with optional overlay text.
 * Renders an image that spans the full width with a warm gradient overlay.
 */
import Image from "next/image";
import type { HeroBlockData } from "@/lib/blocks";

interface HeroBlockProps {
  data: HeroBlockData;
}

export function HeroBlock({ data }: HeroBlockProps) {
  const hasOverlay = data.title || data.subtitle;

  return (
    <section className="relative w-full aspect-[21/9] min-h-[300px] max-h-[500px] rounded-[var(--radius-card)] overflow-hidden bg-[var(--color-sage-light)]">
      {data.image ? (
        <Image
          src={data.image}
          alt={data.alt || data.title || "Hero image"}
          fill
          sizes="100vw"
          className="object-cover"
          priority
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-[var(--color-sage-dark)]/30">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="m21 15-5-5L5 21" />
          </svg>
        </div>
      )}
      {hasOverlay && (
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-dark-brown)]/70 via-transparent to-transparent flex flex-col justify-end p-8">
          {data.title && (
            <h1 className="text-white text-3xl md:text-4xl font-bold font-[var(--font-heading)] drop-shadow-lg">
              {data.title}
            </h1>
          )}
          {data.subtitle && (
            <p className="text-white/90 text-lg mt-2 drop-shadow-md">{data.subtitle}</p>
          )}
        </div>
      )}
    </section>
  );
}
