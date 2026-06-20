/**
 * EmbedBlock — Renders sanitized raw HTML embed code.
 * Useful for YouTube, Instagram, or custom HTML snippets.
 */
import sanitizeHtml from "sanitize-html";
import type { EmbedBlockData } from "@/lib/blocks";

interface EmbedBlockProps {
  data: EmbedBlockData;
}

/** Allow iframe and common embed elements. */
const sanitizeOptions: sanitizeHtml.IOptions = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat([
    "iframe",
    "video",
    "audio",
    "source",
    "blockquote",
  ]),
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    iframe: [
      "src",
      "width",
      "height",
      "frameborder",
      "allowfullscreen",
      "allow",
      "style",
      "title",
    ],
    video: ["src", "controls", "width", "height", "poster"],
    audio: ["src", "controls"],
    source: ["src", "type"],
    blockquote: ["cite", "class"],
  },
};

export function EmbedBlock({ data }: EmbedBlockProps) {
  if (!data.html) {
    return (
      <div className="rounded-[var(--radius-card)] border-2 border-dashed border-[var(--border-color)] p-12 text-center text-[var(--text-secondary)]">
        Paste embed code here.
      </div>
    );
  }

  const cleanHtml = sanitizeHtml(data.html, sanitizeOptions);

  return (
    <div
      className="flex justify-center overflow-hidden rounded-[var(--radius-card)]"
      dangerouslySetInnerHTML={{ __html: cleanHtml }}
    />
  );
}
