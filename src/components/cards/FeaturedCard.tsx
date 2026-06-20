"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { Story, Item } from "@/lib/content";

interface FeaturedCardProps {
  content: Story | Item;
  className?: string;
}

/**
 * FeaturedCard — larger variant for the homepage featured section.
 * Image-forward design with text overlay. Adapts layout for stories vs items.
 */
export function FeaturedCard({ content, className }: FeaturedCardProps) {
  const isStory = content.type === "story";
  const href = isStory
    ? `/stories/${content.slug}`
    : `/${content.type === "doll" ? "dolls" : "crochet"}/${content.slug}`;

  const imageSrc = isStory
    ? (content as Story).hero_image
    : (content as Item).images[0]?.src;

  const altText = isStory
    ? (content as Story).title
    : (content as Item).images[0]?.alt ?? content.title;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      <Link
        href={href}
        className={cn(
          "group block relative bg-[var(--bg-card)] rounded-[var(--radius-card)] overflow-hidden",
          "shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-soft)]",
          "transition-shadow duration-300",
          "aspect-[4/3]",
          className
        )}
      >
        {/* Background image */}
        <div className="absolute inset-0 bg-[var(--color-sage-light)]">
          {imageSrc && (
            <Image
              src={imageSrc}
              alt={altText}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover group-hover:scale-105 transition-transform duration-700"
            />
          )}
        </div>

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-dark-brown)]/70 via-[var(--color-dark-brown)]/20 to-transparent" />

        {/* Text overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <span className="inline-block text-xs px-2 py-1 rounded-full bg-[var(--color-cream)]/90 text-[var(--color-warm-brown)] mb-2">
            {isStory ? "Story" : content.type === "doll" ? "Doll" : "Crochet"}
          </span>
          <h3 className="font-serif text-xl text-white group-hover:text-[var(--color-rose-light)] transition-colors">
            {content.title}
          </h3>
        </div>
      </Link>
    </motion.div>
  );
}
