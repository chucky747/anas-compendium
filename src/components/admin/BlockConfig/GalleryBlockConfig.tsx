/**
 * GalleryBlockConfig — Edit form for Gallery block (multi-image collection).
 */
"use client";

import { ImageUpload } from "@/components/admin/ImageUpload";
import { Trash2 } from "lucide-react";
import type { GalleryBlockData } from "@/lib/blocks";

interface GalleryBlockConfigProps {
  data: GalleryBlockData;
  onChange: (data: Record<string, unknown>) => void;
}

export function GalleryBlockConfig({ data, onChange }: GalleryBlockConfigProps) {
  /** Add newly uploaded images to the gallery array. */
  function handleUpload(urls: string[]) {
    const newImages = urls.map((src) => ({ src, alt: "" }));
    onChange({ images: [...(data.images || []), ...newImages] });
  }

  /** Update alt text for a specific image. */
  function updateAlt(index: number, alt: string) {
    const images = [...(data.images || [])];
    if (images[index]) images[index] = { ...images[index], alt };
    onChange({ images });
  }

  /** Remove an image at the given index. */
  function removeImage(index: number) {
    const images = (data.images || []).filter((_, i) => i !== index);
    onChange({ images });
  }

  const images = data.images || [];

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Add Images</label>
        <ImageUpload
          name="gallery-images"
          label="Upload images"
          multiple
          onChange={handleUpload}
        />
      </div>

      {images.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">{images.length} image(s)</p>
          {images.map((img, i) => (
            <div key={i} className="flex items-center gap-3 bg-white rounded-md border border-gray-200 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={img.alt || `Image ${i + 1}`} className="w-12 h-12 object-cover rounded" />
              <input
                type="text"
                value={img.alt}
                onChange={(e) => updateAlt(i, e.target.value)}
                placeholder="Alt text"
                className="flex-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="text-gray-400 hover:text-red-500 transition-colors p-1"
                aria-label="Remove image"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
