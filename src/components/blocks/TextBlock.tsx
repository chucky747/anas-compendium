/**
 * TextBlock — Rich text content rendered from TipTap HTML.
 * Uses Tailwind prose classes and sanitizes the HTML before rendering.
 */
import sanitizeHtml from "sanitize-html";
import type { TextBlockData } from "@/lib/blocks";

interface TextBlockProps {
  data: TextBlockData;
}

/** Allow only safe tags and attributes for rendered HTML. */
const sanitizeOptions: sanitizeHtml.IOptions = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img"]),
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    img: ["src", "alt", "width", "height"],
  },
};

export function TextBlock({ data }: TextBlockProps) {
  if (!data.html) {
    return (
      <div className="rounded-[var(--radius-card)] border-2 border-dashed border-[var(--border-color)] p-12 text-center text-[var(--text-secondary)]">
        No content yet.
      </div>
    );
  }

  const cleanHtml = sanitizeHtml(data.html, sanitizeOptions);

  return (
    <div
      className="prose prose-lg max-w-none prose-headings:font-[var(--font-heading)] prose-headings:text-[var(--text-primary)] prose-p:text-[var(--text-secondary)] prose-a:text-[var(--accent)] prose-img:rounded-[var(--radius-card)]"
      dangerouslySetInnerHTML={{ __html: cleanHtml }}
    />
  );
}
