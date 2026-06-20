/**
 * CTAButtonBlockConfig — Edit form for CTA button block.
 */
"use client";

import type { CTAButtonBlockData } from "@/lib/blocks";

interface CTAButtonBlockConfigProps {
  data: CTAButtonBlockData;
  onChange: (data: Record<string, unknown>) => void;
}

export function CTAButtonBlockConfig({ data, onChange }: CTAButtonBlockConfigProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Button Text</label>
        <input
          type="text"
          value={data.text || "Learn More"}
          onChange={(e) => onChange({ text: e.target.value })}
          placeholder="Learn More"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] focus:border-transparent"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Link URL</label>
        <input
          type="text"
          value={data.href || ""}
          onChange={(e) => onChange({ href: e.target.value })}
          placeholder="/dolls or https://..."
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] focus:border-transparent"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Variant</label>
        <div className="flex gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="cta-variant"
              checked={data.variant === "primary"}
              onChange={() => onChange({ variant: "primary" })}
              className="text-[var(--admin-accent)]"
            />
            <span className="text-sm text-gray-700">Primary</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="cta-variant"
              checked={data.variant === "secondary"}
              onChange={() => onChange({ variant: "secondary" })}
              className="text-[var(--admin-accent)]"
            />
            <span className="text-sm text-gray-700">Secondary</span>
          </label>
        </div>
      </div>
    </div>
  );
}
