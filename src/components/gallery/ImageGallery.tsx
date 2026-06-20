"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import type { ImageAsset } from "@/lib/content";

interface ImageGalleryProps {
  images: ImageAsset[];
  className?: string;
}

/**
 * ImageGallery — clickable thumbnail grid that opens a warm lightbox.
 * Keyboard navigable. Framer Motion transitions.
 */
export function ImageGallery({ images, className }: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (images.length === 0) return null;

  const firstImage = images[0]!;

  function open(index: number) {
    setActiveIndex(index);
    document.body.style.overflow = "hidden";
  }

  function close() {
    setActiveIndex(null);
    document.body.style.overflow = "";
  }

  function goPrev() {
    if (activeIndex === null) return;
    setActiveIndex(activeIndex === 0 ? images.length - 1 : activeIndex - 1);
  }

  function goNext() {
    if (activeIndex === null) return;
    setActiveIndex(activeIndex === images.length - 1 ? 0 : activeIndex + 1);
  }

  // Keyboard navigation
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") goPrev();
    if (e.key === "ArrowRight") goNext();
  }

  return (
    <>
      {/* Thumbnail grid */}
      <div className={className}>
        {/* Main image (first) */}
        <button
          onClick={() => open(0)}
          className="w-full aspect-[4/3] relative rounded-[var(--radius-card)] overflow-hidden bg-[var(--color-sage-light)] mb-4 focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          aria-label={`View ${firstImage.alt}`}
        >
          <Image
            src={firstImage.src}
            alt={firstImage.alt}
            fill
            sizes="(max-width: 768px) 100vw, 66vw"
            className="object-cover hover:scale-105 transition-transform duration-500"
            priority
          />
        </button>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="grid grid-cols-4 gap-3">
            {images.slice(1).map((img, i) => (
              <button
                key={i}
                onClick={() => open(i + 1)}
                className="aspect-square relative rounded-xl overflow-hidden bg-[var(--color-sage-light)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                aria-label={`View ${img.alt}`}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(max-width: 768px) 25vw, 10vw"
                  className="object-cover hover:scale-110 transition-transform duration-300"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {activeIndex !== null && (() => {
          const activeImage = images[activeIndex]!;
          return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] bg-[var(--color-dark-brown)]/95 flex items-center justify-center"
            onClick={close}
            onKeyDown={handleKeyDown}
            tabIndex={0}
            role="dialog"
            aria-modal="true"
            aria-label="Image lightbox"
          >
            {/* Close button */}
            <button
              onClick={close}
              className="absolute top-6 right-6 z-10 p-3 rounded-xl bg-[var(--color-cream)]/10 text-[var(--color-cream)] hover:bg-[var(--color-cream)]/20 transition-colors"
              aria-label="Close lightbox"
            >
              <X size={24} />
            </button>

            {/* Previous */}
            {images.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); goPrev(); }}
                className="absolute left-4 z-10 p-3 rounded-xl bg-[var(--color-cream)]/10 text-[var(--color-cream)] hover:bg-[var(--color-cream)]/20 transition-colors"
                aria-label="Previous image"
              >
                <ChevronLeft size={28} />
              </button>
            )}

            {/* Image */}
            <motion.div
              key={activeIndex}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="relative max-w-5xl max-h-[85vh] w-full h-full mx-16"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={activeImage.src}
                alt={activeImage.alt}
                fill
                sizes="90vw"
                className="object-contain"
                priority
              />
            </motion.div>

            {/* Image alt + counter */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center">
              <p className="text-[var(--color-cream)]/80 text-sm mb-2">
                {activeImage.alt}
              </p>
              <p className="text-[var(--color-cream)]/50 text-xs">
                {activeIndex + 1} of {images.length}
              </p>
            </div>

            {/* Next */}
            {images.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); goNext(); }}
                className="absolute right-4 z-10 p-3 rounded-xl bg-[var(--color-cream)]/10 text-[var(--color-cream)] hover:bg-[var(--color-cream)]/20 transition-colors"
                aria-label="Next image"
              >
                <ChevronRight size={28} />
              </button>
            )}
          </motion.div>
          );
        })()}
      </AnimatePresence>
    </>
  );
}
