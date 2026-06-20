/**
 * GalleryBlock — Multi-image gallery using the existing ImageGallery lightbox component.
 * Converts the simple { src, alt } format to ImageAsset[] for the gallery.
 */
import { ImageGallery } from "@/components/gallery/ImageGallery";
import type { GalleryBlockData } from "@/lib/blocks";
import type { ImageAsset } from "@/lib/content";

interface GalleryBlockProps {
  data: GalleryBlockData;
}

export function GalleryBlock({ data }: GalleryBlockProps) {
  if (!data.images || data.images.length === 0) {
    return (
      <div className="rounded-[var(--radius-card)] border-2 border-dashed border-[var(--border-color)] p-12 text-center text-[var(--text-secondary)]">
        No images added yet.
      </div>
    );
  }

  /** Map to the ImageAsset shape expected by ImageGallery. */
  const assets: ImageAsset[] = data.images.map((img) => ({
    src: img.src,
    alt: img.alt || "",
  }));

  return <ImageGallery images={assets} />;
}
