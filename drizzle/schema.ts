/**
 * Drizzle ORM schema for Ana's Compendium.
 * SQLite is the primary source of truth — YAML files are seed-only.
 * Admin CRUD operations write directly to these tables.
 */
import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

// ── Users (admin authentication) ────────────────────────

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: text("created_at").notNull(),
});

// ── Stories ─────────────────────────────────────────────

export const stories = sqliteTable("stories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  ageRangeMin: integer("age_range_min").notNull(),
  ageRangeMax: integer("age_range_max").notNull(),
  publishedDate: text("published_date").notNull(),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  tags: text("tags", { mode: "json" }).$type<string[]>().notNull().default([]),
  heroImage: text("hero_image").notNull(),
  thumbnail: text("thumbnail").notNull(),
  summary: text("summary").notNull(),
  contentMdx: text("content_mdx").notNull(),
  status: text("status").notNull().default("draft"),
});

// ── Items (dolls + crochet) ─────────────────────────────

export const items = sqliteTable("items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  type: text("type").notNull(), // "doll" | "crochet"
  category: text("category").notNull(),
  materials: text("materials", { mode: "json" }).$type<string[]>().notNull().default([]),
  techniques: text("techniques", { mode: "json" }).$type<string[]>().notNull().default([]),
  price: real("price"),
  sold: integer("sold", { mode: "boolean" }).notNull().default(false),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  tags: text("tags", { mode: "json" }).$type<string[]>().notNull().default([]),
  images: text("images", { mode: "json" }).$type<{ src: string; alt: string }[]>().notNull().default([]),
  description: text("description").notNull(),
  careInstructions: text("care_instructions").notNull().default(""),
  status: text("status").notNull().default("draft"),
  // Doll-specific
  heightCm: real("height_cm"),
  weightG: real("weight_g"),
  // Crochet-specific
  dimensions: text("dimensions"),
  patternDifficulty: text("pattern_difficulty"),
  yarnWeight: text("yarn_weight"),
  hookSize: text("hook_size"),
});

// ── Custom Pages (user-created, like WordPress pages) ───

export const pages = sqliteTable("pages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  content: text("content").notNull().default(""),
  status: text("status").notNull().default("draft"),
  showInNav: integer("show_in_nav", { mode: "boolean" }).notNull().default(true),
  blocks: text("blocks").notNull().default("[]"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

// ── Site Config (key-value store) ───────────────────────

export const siteConfig = sqliteTable("site_config", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});
