import { z } from "zod";
import { RESERVED_SLUGS } from "@/lib/content";

// ── Constants reused across schemas ────────────────────

const ITEM_STATUSES = ["draft", "published", "sold"] as const;
const PAGE_STATUSES = ["draft", "published"] as const;
const ITEM_TYPES = ["doll", "crochet"] as const;

// ── Helpers ────────────────────────────────────────────

/** Reusable slug pattern: lowercase, hyphens, no trailing/leading hyphens. */
const slugField = z
  .string()
  .min(1, "Slug is required")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must be lowercase letters, numbers, and hyphens only. No leading/trailing hyphens.",
  );

/** Auto-generate a slug from a title (for client-side preview). */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "") // remove non-word chars
    .replace(/[\s_]+/g, "-") // spaces/underscores → hyphens
    .replace(/-+/g, "-") // collapse multiple hyphens
    .replace(/^-+|-+$/g, ""); // trim leading/trailing hyphens
}

// ── Story Schema ───────────────────────────────────────

export const storySchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: slugField,
  ageRangeMin: z.coerce.number().int().min(0),
  ageRangeMax: z.coerce.number().int().min(0),
  publishedDate: z.string().min(1, "Published date is required"),
  featured: z.coerce.boolean(),
  tags: z.array(z.string()).default([]),
  heroImage: z.string().default(""),
  thumbnail: z.string().default(""),
  summary: z.string().min(1, "Summary is required"),
  content: z.string().min(1, "Content is required"),
  status: z.enum(ITEM_STATUSES).default("draft"),
});

export type StoryInput = z.infer<typeof storySchema>;

// ── Item Schemas (Doll + Crochet) ──────────────────────

/** Base item fields shared by dolls and crochet. */
const baseItemSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: slugField,
  type: z.enum(ITEM_TYPES),
  category: z.string().min(1, "Category is required"),
  materials: z.array(z.string()).default([]),
  techniques: z.array(z.string()).default([]),
  price: z.coerce.number().min(0).nullable().default(null),
  sold: z.coerce.boolean().default(false),
  featured: z.coerce.boolean().default(false),
  tags: z.array(z.string()).default([]),
  images: z
    .array(z.object({ src: z.string(), alt: z.string() }))
    .default([]),
  description: z.string().min(1, "Description is required"),
  careInstructions: z.string().default(""),
  status: z.enum(ITEM_STATUSES).default("draft"),
});

/** Doll-specific fields extend base item. */
export const dollSchema = baseItemSchema.extend({
  type: z.literal("doll"),
  heightCm: z.coerce.number().min(0).nullable().default(null),
  weightG: z.coerce.number().min(0).nullable().default(null),
  dimensions: z.string().nullable().default(null),
  patternDifficulty: z.string().nullable().default(null),
  yarnWeight: z.string().nullable().default(null),
  hookSize: z.string().nullable().default(null),
});

/** Crochet-specific fields extend base item. */
export const crochetSchema = baseItemSchema.extend({
  type: z.literal("crochet"),
  heightCm: z.coerce.number().min(0).nullable().default(null),
  weightG: z.coerce.number().min(0).nullable().default(null),
  dimensions: z.string().nullable().default(null),
  patternDifficulty: z.string().nullable().default(null),
  yarnWeight: z.string().nullable().default(null),
  hookSize: z.string().nullable().default(null),
});

/** Discriminated union: validates as doll or crochet based on type field. */
export const itemSchema = z.discriminatedUnion("type", [
  dollSchema,
  crochetSchema,
]);

export type DollInput = z.infer<typeof dollSchema>;
export type CrochetInput = z.infer<typeof crochetSchema>;
export type ItemInput = z.infer<typeof itemSchema>;

// ── Page Schema ────────────────────────────────────────

export const pageSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: slugField.refine(
    (slug) => !RESERVED_SLUGS.includes(slug),
    "This slug is reserved and cannot be used for a custom page.",
  ),
  content: z.string().default(""),
  status: z.enum(PAGE_STATUSES).default("draft"),
  showInNav: z.coerce.boolean().default(true),
  blocks: z.string().default("[]"),
});

export type PageInput = z.infer<typeof pageSchema>;

// ── Site Config Schema (for admin settings form) ──────

export const siteConfigInputSchema = z.object({
  site_name: z.string().min(1, "Site name is required"),
  site_tagline: z.string().default(""),
  site_description: z.string().default(""),
  artist_name: z.string().min(1, "Artist name is required"),
  artist_bio: z.string().default(""),
  artist_photo: z.string().default(""),
  artist_contactEmail: z.string().email("Valid email is required").or(z.literal("")),
  artist_instagram: z.string().default(""),
  artist_etsy: z.string().default(""),
  artist_website: z.string().default(""),
  footer_tagline: z.string().default(""),
  footer_copyrightText: z.string().default(""),
});

export type SiteConfigInput = z.infer<typeof siteConfigInputSchema>;

// ── Artist Profile Schema ──────────────────────────────

export const artistProfileSchema = z.object({
  name: z.string().min(1, "Name is required"),
  bio: z.string().default(""),
  photo: z.string().default(""),
  contactEmail: z.string().email("Valid email is required").or(z.literal("")),
  instagram: z.string().default(""),
  etsy: z.string().default(""),
  website: z.string().default(""),
});

export type ArtistProfileInput = z.infer<typeof artistProfileSchema>;
