"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { Story } from "@/lib/content";

interface StoryCardProps {
  story: Story;
  featured?: boolean;
  className?: string;
}

/**
 * StoryCard — displays a story thumbnail, title, age range, and summary.
 * Links to the story detail page. Warm hover animation with soft lift.
 */
export function StoryCard({ story, featured = false, className }: StoryCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      <Link
        href={`/stories/${story.slug}`}
        className={cn(
          "group block bg-[var(--bg-card)] rounded-[var(--radius-card)] overflow-hidden",
          "shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-soft)]",
          "transition-shadow duration-300",
          className
        )}
      >
        {/* Thumbnail */}
        <div className={cn("relative overflow-hidden", featured ? "aspect-[2/1]" : "aspect-[4/3]")}>
          <div className="absolute inset-0 bg-[var(--color-sage-light)] flex items-center justify-center">
            <span className="text-[var(--text-muted)] font-serif text-4xl">🌸</span>
          </div>
          {story.thumbnail && (
            <Image
              src={story.thumbnail}
              alt={story.title}
              fill
              sizes={featured ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, 33vw"}
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          )}
        </div>

        {/* Content */}
        <div className="p-5">
          {/* Age badge */}
          <span className="inline-block text-xs px-2 py-1 rounded-full bg-[var(--color-rose-light)] text-[var(--color-warm-brown)] mb-2">
            Ages {story.age_range[0]}–{story.age_range[1]}
          </span>

          <h3 className="font-serif text-lg leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors mb-2">
            {story.title}
          </h3>

          <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
            {story.summary}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
