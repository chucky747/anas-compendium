"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/utils";
import type { Item, DollItem, CrochetItem } from "@/lib/content";

interface ItemCardProps {
  item: Item;
  className?: string;
}

/**
 * ItemCard — displays a doll or crochet item preview card.
 * Shows hero image, title, type badge, price, and sold overlay.
 * Warm hover animation with soft lift.
 */
export function ItemCard({ item, className }: ItemCardProps) {
  const href = `/${item.type === "doll" ? "dolls" : "crochet"}/${item.slug}`;
  const typeLabel = item.type === "doll" ? "Doll" : "Crochet";
  const subtile =
    item.type === "doll"
      ? `${(item as DollItem).height_cm}cm — ${item.category}`
      : (item as CrochetItem).dimensions;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      <Link
        href={href}
        className={cn(
          "group block bg-[var(--bg-card)] rounded-[var(--radius-card)] overflow-hidden",
          "shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-soft)]",
          "transition-shadow duration-300 relative",
          item.sold && "opacity-80",
          className
        )}
      >
        {/* Image */}
        <div className="aspect-square relative overflow-hidden">
          <div className="absolute inset-0 bg-[var(--color-sage-light)] flex items-center justify-center">
            <span className="text-[var(--text-muted)] font-serif text-4xl">
              {item.type === "doll" ? "🧵" : "🧶"}
            </span>
          </div>
          {item.images[0] && (
            <Image
              src={item.images[0].src}
              alt={item.images[0].alt}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          )}

          {/* Sold overlay */}
          {item.sold && (
            <div className="absolute inset-0 bg-[var(--color-warm-brown)]/40 flex items-center justify-center">
              <span className="text-white font-serif text-lg tracking-widest uppercase bg-[var(--color-warm-brown)]/80 px-4 py-2 rounded-xl">
                Sold
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5">
          {/* Type badge */}
          <span className="inline-block text-xs px-2 py-1 rounded-full bg-[var(--color-sage-light)] text-[var(--color-soft-brown)] mb-2">
            {typeLabel}
          </span>

          <h3 className="font-serif text-lg leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors mb-1">
            {item.title}
          </h3>

          <p className="text-sm text-[var(--text-muted)] mb-2">{subtile}</p>

          {/* Price */}
          {item.price !== undefined && (
            <p className="text-sm font-medium text-[var(--accent)]">
              {formatPrice(item.price)}
              {item.sold && <span className="text-[var(--text-muted)] ml-2 line-through">{formatPrice(item.price)}</span>}
            </p>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
