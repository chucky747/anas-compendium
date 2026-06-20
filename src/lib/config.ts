/**
 * Content loader — queries SQLite via Drizzle for all site content.
 *
 * SQLite is the primary source of truth. YAML files in config/ are seed-only.
 * All public pages and the admin panel query through these functions.
 * Results are memoized per server lifetime; use invalidateConfigCache() after mutations.
 */
import { db } from "./db";
import { stories, items, siteConfig, pages } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import type { SiteConfig, Story, Item, DollItem, CrochetItem, Page } from "./content";

// ── Memoized config cache (module-level, lives for server lifetime) ──

let _siteConfig: SiteConfig | null = null;
let _allStories: Story[] | null = null;
let _allItems: Item[] | null = null;
let _allPages: Page[] | null = null;

// ── DB row → TS type mappers ───────────────────────────

/** Map a DB story row to the Story TypeScript interface. */
function mapStoryRow(row: typeof stories.$inferSelect): Story {
  return {
    id: row.id,
    type: "story",
    title: row.title,
    slug: row.slug,
    age_range: [row.ageRangeMin, row.ageRangeMax],
    published_date: row.publishedDate,
    featured: row.featured,
    tags: row.tags as string[],
    hero_image: row.heroImage,
    thumbnail: row.thumbnail,
    summary: row.summary,
    content_mdx: row.contentMdx,
    status: row.status as Story["status"],
  };
}

/** Map a DB item row to the Item TypeScript interface (discriminated union). */
function mapItemRow(row: typeof items.$inferSelect): Item {
  const base = {
    id: row.id,
    title: row.title,
    slug: row.slug,
    featured: row.featured,
    materials: row.materials as string[],
    techniques: row.techniques as string[],
    images: row.images as { src: string; alt: string }[],
    description: row.description,
    care_instructions: row.careInstructions,
    status: row.status as Item["status"],
    price: row.price ?? undefined,
    sold: row.sold,
    tags: row.tags as string[],
  };

  if (row.type === "doll") {
    return {
      ...base,
      type: "doll",
      category: row.category as DollItem["category"],
      height_cm: row.heightCm ?? 0,
      weight_g: row.weightG ?? undefined,
    };
  }

  return {
    ...base,
    type: "crochet",
    category: row.category as CrochetItem["category"],
    dimensions: row.dimensions ?? "",
    pattern_difficulty: row.patternDifficulty ?? undefined,
    yarn_weight: row.yarnWeight ?? undefined,
    hook_size: row.hookSize ?? undefined,
  };
}

// ── Site config reconstruction from key-value table ─────

/** Rebuild the SiteConfig object from the key-value `site_config` table. */
function loadSiteConfig(): SiteConfig {
  const rows = db.select().from(siteConfig).all();
  const map = new Map(rows.map((r) => [r.key, r.value]));

  // Parse each top-level section from its JSON-encoded value
  const site = JSON.parse(map.get("site") ?? "{}") as SiteConfig["site"];
  const artist = JSON.parse(map.get("artist") ?? "{}") as SiteConfig["artist"];
  const navigation = JSON.parse(map.get("navigation") ?? "{}") as SiteConfig["navigation"];
  const homepage = JSON.parse(map.get("homepage") ?? "{}") as SiteConfig["homepage"];
  const seo = JSON.parse(map.get("seo") ?? "{}") as SiteConfig["seo"];
  const footer = JSON.parse(map.get("footer") ?? "{}") as SiteConfig["footer"];

  // Merge published custom pages that have showInNav enabled into the main nav.
  // Start with the configured order from siteConfig, then auto-append any new
  // published pages that aren't in the list yet, and remove any that refer to
  // deleted/unpublished pages.
  const navPages = db
    .select({ title: pages.title, slug: pages.slug, showInNav: pages.showInNav })
    .from(pages)
    .where(eq(pages.status, "published"))
    .all();
  const dynamicLinks = navPages
    .filter((p) => p.showInNav !== false)
    .map((p) => ({ label: p.title, href: `/${p.slug}` }));

  // Build a set of hrefs already in the configured nav to avoid duplicates
  const configuredHrefs = new Set((navigation.main || []).map((l) => l.href));

  // Auto-append any published pages not already in the configured nav.
  // Do NOT filter navigation.main — static routes (/stories, /dolls, /about)
  // live there and must be preserved.
  const newLinks = dynamicLinks.filter((l) => !configuredHrefs.has(l.href));
  const mainNav = [...(navigation.main || []), ...newLinks];

  return { site, artist, navigation: { main: mainNav }, homepage, seo, footer };
}

// ── Public API ──────────────────────────────────────────

/** Get the full site configuration, rebuilt from the `site_config` table. */
export function getSiteConfig(): SiteConfig {
  return loadSiteConfig();
}

/** Get all published stories, sorted by date descending. */
export function getAllStories(): Story[] {
  if (_allStories) return _allStories;
  const rows = db
    .select()
    .from(stories)
    .where(eq(stories.status, "published"))
    .all();
  _allStories = rows
    .map(mapStoryRow)
    .sort(
      (a, b) =>
        new Date(b.published_date).getTime() -
        new Date(a.published_date).getTime()
    );
  return _allStories;
}

/** Get a single story by slug. Returns undefined if not found. */
export function getStoryBySlug(slug: string): Story | undefined {
  return getAllStories().find((s) => s.slug === slug);
}

/** Get all featured stories. */
export function getFeaturedStories(): Story[] {
  return getAllStories().filter((s) => s.featured);
}

/** Get all published items (dolls + crochet), sorted alphabetically. */
export function getAllItems(): Item[] {
  if (_allItems) return _allItems;
  const rows = db
    .select()
    .from(items)
    .where(eq(items.status, "published"))
    .all();
  _allItems = rows
    .map(mapItemRow)
    .sort((a, b) => a.title.localeCompare(b.title));
  return _allItems;
}

/** Get items filtered by type (doll or crochet). */
export function getItemsByType(type: "doll" | "crochet"): Item[] {
  return getAllItems().filter((i) => i.type === type);
}

/** Get dolls specifically. */
export function getDolls(): DollItem[] {
  return getItemsByType("doll") as DollItem[];
}

/** Get crochet items specifically. */
export function getCrochetItems(): CrochetItem[] {
  return getItemsByType("crochet") as CrochetItem[];
}

/** Get a single item by slug (searches across dolls and crochet). */
export function getItemBySlug(slug: string): Item | undefined {
  return getAllItems().find((i) => i.slug === slug);
}

/** Get featured items. */
export function getFeaturedItems(): Item[] {
  return getAllItems().filter((i) => i.featured);
}

/** Get all unique tags across all content types. */
export function getAllTags(): string[] {
  const allStories = getAllStories();
  const allItems = getAllItems();
  const tagSet = new Set<string>();
  for (const s of allStories) {
    for (const t of s.tags) tagSet.add(t);
  }
  for (const i of allItems) {
    for (const t of i.tags) tagSet.add(t);
  }
  return [...tagSet].sort();
}

/** Get content (stories + items) matching a specific tag. */
export function getContentByTag(tag: string): (Story | Item)[] {
  const matchingStories = getAllStories().filter((s) => s.tags.includes(tag));
  const matchingItems = getAllItems().filter((i) => i.tags.includes(tag));
  return [...matchingStories, ...matchingItems];
}

/** Get all custom pages (including drafts for admin; public only sees published). */
export function getAllPages(): Page[] {
  if (_allPages) return _allPages;
  const rows = db.select().from(pages).all();
  _allPages = rows.map((row) => ({
    ...row,
    status: row.status as Page["status"],
  }));
  return _allPages;
}

/** Get a single published page by slug. */
export function getPageBySlug(slug: string): Page | undefined {
  return getAllPages().find((p) => p.slug === slug && p.status === "published");
}

/** Get any page by slug (draft or published) — for admin live editor. */
export function getPageBySlugForAdmin(slug: string): (Page & { id: number }) | undefined {
  const rows = db.select().from(pages).where(eq(pages.slug, slug)).all();
  if (rows.length === 0) return undefined;
  const row = rows[0]!;
  return {
    ...row,
    status: row.status as Page["status"],
  };
}

/** Invalidate all caches — call after any content mutation. */
export function invalidateConfigCache(): void {
  _siteConfig = null;
  _allStories = null;
  _allItems = null;
  _allPages = null;
}
