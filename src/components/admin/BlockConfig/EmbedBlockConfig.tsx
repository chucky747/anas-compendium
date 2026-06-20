/**
 * EmbedBlockConfig — Edit form for Embed block (raw HTML/iframe code).
 */
"use client";

import type { EmbedBlockData } from "@/lib/blocks";

interface EmbedBlockConfigProps {
  data: EmbedBlockData;
  onChange: (data: Record<string, unknown>) => void;
}

export function EmbedBlockConfig({ data, onChange }: EmbedBlockConfigProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">Embed Code</label>
      <textarea
        value={data.html || ""}
        onChange={(e) => onChange({ html: e.target.value })}
        placeholder='Paste HTML embed code here, e.g.: <iframe src="..." ...></iframe>'
        rows={6}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] focus:border-transparent resize-vertical"
      />
      <p className="mt-1 text-xs text-gray-400">
        Supported: iframe, video, audio, blockquote. Unsafe tags are stripped on render.
      </p>
    </div>
  );
}
