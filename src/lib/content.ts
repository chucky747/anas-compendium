/**
 * Content type definitions for Ana's Compendium.
 * These types are the contract between YAML configs, the database schema,
 * the config loader, and all UI components.
 */

// ── Site Configuration ──────────────────────────────────

export interface SocialLinks {
  instagram?: string;
  etsy?: string;
  ravelry?: string;
  website?: string;
}

export interface Artist {
  name: string;
  bio: string;
  photo: string;
  contact_email: string;
  social: SocialLinks;
}

export interface NavigationItem {
  label: string;
  href: string;
}

export type HomepageHeroType = "carousel" | "featured_grid" | "single_image";

export interface HomepageSection {
  type: "featured_items" | "recent_stories" | "artist_note";
  title?: string;
  count?: number;
  text?: string;
}

export interface SEOConfig {
  default_title: string;
  title_template: string;
  default_description: string;
  og_image: string;
}

export interface FooterConfig {
  tagline: string;
  copyrightText: string;
}

export interface SiteConfig {
  site: {
    name: string;
    tagline: string;
    description: string;
  };
  artist: Artist;
  navigation: {
    main: NavigationItem[];
  };
  homepage: {
    hero_type: HomepageHeroType;
    hero_image?: string;
    sections: HomepageSection[];
  };
  seo: SEOConfig;
  footer: FooterConfig;
}

// ── Item Status ─────────────────────────────────────────

export const ITEM_STATUSES = ["published", "draft", "sold"] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];

// ── Content Types ───────────────────────────────────────

export interface Story {
  id: number;
  type: "story";
  title: string;
  slug: string;
  age_range: [number, number];
  published_date: string;
  featured: boolean;
  tags: string[];
  hero_image: string;
  thumbnail: string;
  summary: string;
  content_mdx: string;
  status: ItemStatus;
}

export interface ImageAsset {
  src: string;
  alt: string;
}

export type ItemCategory = "children" | "adult" | "wearable" | "accessory" | "decorative";

export interface BaseItem {
  id: number;
  title: string;
  slug: string;
  featured: boolean;
  materials: string[];
  techniques: string[];
  images: ImageAsset[];
  description: string;
  care_instructions: string;
  status: ItemStatus;
  price?: number;
  sold: boolean;
  tags: string[];
}

export interface DollItem extends BaseItem {
  type: "doll";
  category: "children" | "adult";
  height_cm: number;
  weight_g?: number;
}

export interface CrochetItem extends BaseItem {
  type: "crochet";
  category: "wearable" | "accessory" | "decorative";
  dimensions: string;
  pattern_difficulty?: string;
  yarn_weight?: string;
  hook_size?: string;
}

export type Item = DollItem | CrochetItem;
export type ContentType = "story" | "doll" | "crochet";

// ── Custom Pages ────────────────────────────────────────

/** User-created pages (like WordPress pages), stored in the `pages` table. */
export interface Page {
  id: number;
  slug: string;
  title: string;
  content: string;
  status: ItemStatus;
  showInNav: boolean;
  blocks: string;
  createdAt: string;
  updatedAt: string;
}

/** Slugs reserved by the app — custom pages cannot use these. */
export const RESERVED_SLUGS: readonly string[] = [
  "stories", "dolls", "crochet", "about", "search",
  "tags", "admin", "api", "login", "sitemap.xml",
];

// ── Navigation Helpers ──────────────────────────────────

/** Discriminated union tag check */
export function isStory(content: Story | Item): content is Story {
  return content.type === "story";
}

export function isDoll(item: Item): item is DollItem {
  return item.type === "doll";
}

export function isCrochet(item: Item): item is CrochetItem {
  return item.type === "crochet";
}

/** Get the URL path for a content item */
export function getContentPath(content: Story | Item): string {
  if (isStory(content)) return `/stories/${content.slug}`;
  return `/${content.type === "doll" ? "dolls" : "crochet"}/${content.slug}`;
}

/** Get human-readable type label */
export function getTypeLabel(type: ContentType): string {
  switch (type) {
    case "story": return "Story";
    case "doll": return "Doll";
    case "crochet": return "Crochet";
  }
}
