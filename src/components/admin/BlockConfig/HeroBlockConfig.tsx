/**
 * HeroBlockConfig — Edit form for Hero block (full-width image + overlay text).
 */
"use client";

import { ImageUpload } from "@/components/admin/ImageUpload";
import type { HeroBlockData } from "@/lib/blocks";

interface HeroBlockConfigProps {
  data: HeroBlockData;
  onChange: (data: Record<string, unknown>) => void;
}

export function HeroBlockConfig({ data, onChange }: HeroBlockConfigProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Hero Image</label>
        <ImageUpload
          name="hero-image"
          label="Upload hero image"
          defaultValue={data.image}
          onChange={(urls) => onChange({ image: urls[0] || "" })}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Overlay Title</label>
          <input
            type="text"
            value={data.title || ""}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="Welcome to our shop"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Overlay Subtitle</label>
          <input
            type="text"
            value={data.subtitle || ""}
            onChange={(e) => onChange({ subtitle: e.target.value })}
            placeholder="Handcrafted with love"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] focus:border-transparent"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Alt Text</label>
        <input
          type="text"
          value={data.alt || ""}
          onChange={(e) => onChange({ alt: e.target.value })}
          placeholder="Describe the image"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] focus:border-transparent"
        />
      </div>
    </div>
  );
}
