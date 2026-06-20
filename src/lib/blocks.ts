/**
 * Page builder block type system.
 * Each Page can contain an ordered list of content blocks.
 * Blocks are stored as a JSON array in the `blocks` column of the `pages` table.
 */

// ── Block Type Union ──────────────────────────────────

export const BLOCK_TYPES = [
  "hero",
  "gallery",
  "text",
  "specs",
  "tags",
  "cta",
  "cards",
  "embed",
] as const;

export type BlockType = (typeof BLOCK_TYPES)[number];

/** Human-readable labels for the block type selector. */
export const BLOCK_TYPE_LABELS: Record<BlockType, string> = {
  hero: "Hero Image",
  gallery: "Image Gallery",
  text: "Rich Text",
  specs: "Specifications",
  tags: "Tags",
  cta: "Call to Action",
  cards: "Card Grid",
  embed: "Embed / HTML",
};

/** Icons (lucide-react names) for each block type. */
export const BLOCK_TYPE_ICONS: Record<BlockType, string> = {
  hero: "Image",
  gallery: "Images",
  text: "AlignLeft",
  specs: "List",
  tags: "Tags",
  cta: "MousePointerClick",
  cards: "LayoutGrid",
  embed: "Code",
};

// ── Per-Block Data Shapes ─────────────────────────────

export interface HeroBlockData {
  image: string; // URL from upload
  alt?: string;
  title?: string; // optional overlay title
  subtitle?: string; // optional overlay subtitle
}

export interface GalleryBlockData {
  images: { src: string; alt: string }[];
}

export interface TextBlockData {
  html: string; // TipTap HTML content
}

export interface SpecsBlockData {
  rows: { key: string; value: string }[];
}

export interface TagsBlockData {
  items: string[];
}

export interface CTAButtonBlockData {
  text: string;
  href: string;
  variant: "primary" | "secondary";
}

export interface CardsBlockData {
  type: "stories" | "items";
  ids: number[]; // manually selected content IDs
}

export interface EmbedBlockData {
  html: string; // raw embed code, sanitized on render
}

/** Discriminated union of all block data types. */
export type BlockData =
  | HeroBlockData
  | GalleryBlockData
  | TextBlockData
  | SpecsBlockData
  | TagsBlockData
  | CTAButtonBlockData
  | CardsBlockData
  | EmbedBlockData;

// ── Page Block ────────────────────────────────────────

/**
 * A single block within a page.
 * Stored serialized as part of the `blocks` JSON array on the pages table.
 */
export interface PageBlock {
  id: string; // unique client-side ID (crypto.randomUUID)
  type: BlockType;
  order: number; // display order (0-based)
  data: BlockData;
}

// ── Default Block Data Factories ─────────────────────

/** Return sensible default data for a new block of the given type. */
export function getDefaultBlockData(type: BlockType): BlockData {
  switch (type) {
    case "hero":
      return { image: "", alt: "" } as HeroBlockData;
    case "gallery":
      return { images: [] } as GalleryBlockData;
    case "text":
      return { html: "" } as TextBlockData;
    case "specs":
      return { rows: [{ key: "", value: "" }] } as SpecsBlockData;
    case "tags":
      return { items: [] } as TagsBlockData;
    case "cta":
      return { text: "Learn More", href: "", variant: "primary" } as CTAButtonBlockData;
    case "cards":
      return { type: "items", ids: [] } as CardsBlockData;
    case "embed":
      return { html: "" } as EmbedBlockData;
  }
}

// ── Validation Helpers ───────────────────────────────

/** Validate a raw JSON value as a PageBlock array. Returns blocks or empty array. */
export function parseBlocks(raw: unknown): PageBlock[] {
  if (!raw || typeof raw !== "string") return [];
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter(
      (b): b is PageBlock =>
        typeof b.id === "string" &&
        BLOCK_TYPES.includes(b.type) &&
        typeof b.order === "number" &&
        typeof b.data === "object" &&
        b.data !== null,
    );
  } catch {
    return [];
  }
}
