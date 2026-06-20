/**
 * Seed script — reads YAML configs and upserts into SQLite.
 * Also creates admin user from environment variables.
 * Idempotent — safe to run multiple times.
 * Usage: npx tsx scripts/seed.ts
 */
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";
import bcrypt from "bcryptjs";
import Database from "better-sqlite3";
import type { Story, Item, SiteConfig } from "../src/lib/content";

const CONFIG_DIR = path.join(process.cwd(), "config");
const STORIES_DIR = path.join(CONFIG_DIR, "stories");
const ITEMS_DIR = path.join(CONFIG_DIR, "items");

function readYamlFile<T>(filePath: string): T {
  const raw = fs.readFileSync(filePath, "utf-8");
  return yaml.load(raw) as T;
}

function readYamlDir<T>(dirPath: string): T[] {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath)
    .filter((f) => f.endsWith(".yaml") || f.endsWith(".yml"))
    .map((f) => readYamlFile<T>(path.join(dirPath, f)));
}

// ── Main ────────────────────────────────────────────────

async function main() {
  // Ensure data directory exists
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

  const sqlite = new Database(
    process.env.DATABASE_URL || "data/compendium.db"
  );
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");

  console.log("📖 Reading YAML configs...");

  const allStories = readYamlDir<Story>(STORIES_DIR);
  const allItems = readYamlDir<Item>(ITEMS_DIR);
  const siteConfig = readYamlFile<SiteConfig>(path.join(CONFIG_DIR, "site.yaml"));

  // Push schema
  console.log("🔄 Pushing schema...");
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS stories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      age_range_min INTEGER NOT NULL,
      age_range_max INTEGER NOT NULL,
      published_date TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0,
      tags TEXT NOT NULL DEFAULT '[]',
      hero_image TEXT NOT NULL,
      thumbnail TEXT NOT NULL,
      summary TEXT NOT NULL,
      content_mdx TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft'
    );
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      category TEXT NOT NULL,
      materials TEXT NOT NULL DEFAULT '[]',
      techniques TEXT NOT NULL DEFAULT '[]',
      price REAL,
      sold INTEGER NOT NULL DEFAULT 0,
      featured INTEGER NOT NULL DEFAULT 0,
      tags TEXT NOT NULL DEFAULT '[]',
      images TEXT NOT NULL DEFAULT '[]',
      description TEXT NOT NULL,
      care_instructions TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft',
      height_cm REAL,
      weight_g REAL,
      dimensions TEXT,
      pattern_difficulty TEXT,
      yarn_weight TEXT,
      hook_size TEXT
    );
    CREATE TABLE IF NOT EXISTS pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      content TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft',
      show_in_nav INTEGER NOT NULL DEFAULT 1,
      blocks TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS site_config (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // Migration: add columns that may be missing on existing databases
  try { sqlite.exec(`ALTER TABLE pages ADD COLUMN show_in_nav INTEGER NOT NULL DEFAULT 1`); } catch { /* column exists */ }
  try { sqlite.exec(`ALTER TABLE pages ADD COLUMN blocks TEXT NOT NULL DEFAULT '[]'`); } catch { /* column exists */ }

  // ── Upsert stories ─────────────────────────────────

  const insertStory = sqlite.prepare(`
    INSERT INTO stories (slug, title, age_range_min, age_range_max, published_date, featured, tags, hero_image, thumbnail, summary, content_mdx, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      title = excluded.title, age_range_min = excluded.age_range_min, age_range_max = excluded.age_range_max,
      published_date = excluded.published_date, featured = excluded.featured, tags = excluded.tags,
      hero_image = excluded.hero_image, thumbnail = excluded.thumbnail, summary = excluded.summary,
      content_mdx = excluded.content_mdx, status = excluded.status
  `);

  const insertItem = sqlite.prepare(`
    INSERT INTO items (slug, title, type, category, materials, techniques, price, sold, featured, tags, images, description, care_instructions, status, height_cm, weight_g, dimensions, pattern_difficulty, yarn_weight, hook_size)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      title = excluded.title, type = excluded.type, category = excluded.category,
      materials = excluded.materials, techniques = excluded.techniques, price = excluded.price,
      sold = excluded.sold, featured = excluded.featured, tags = excluded.tags,
      images = excluded.images, description = excluded.description, care_instructions = excluded.care_instructions,
      status = excluded.status, height_cm = excluded.height_cm, weight_g = excluded.weight_g,
      dimensions = excluded.dimensions, pattern_difficulty = excluded.pattern_difficulty,
      yarn_weight = excluded.yarn_weight, hook_size = excluded.hook_size
  `);

  console.log(`📝 Seeding ${allStories.length} stories...`);
  const upsertStories = sqlite.transaction((storyData: Story[]) => {
    for (const s of storyData) {
      insertStory.run(
        s.slug, s.title, s.age_range[0], s.age_range[1], s.published_date,
        s.featured ? 1 : 0, JSON.stringify(s.tags),
        s.hero_image, s.thumbnail, s.summary, s.content_mdx, s.status
      );
    }
  });
  upsertStories(allStories);

  console.log(`📝 Seeding ${allItems.length} items...`);
  const upsertItems = sqlite.transaction((itemData: Item[]) => {
    for (const i of itemData) {
      const isDoll = i.type === "doll";
      insertItem.run(
        i.slug, i.title, i.type, i.category,
        JSON.stringify(i.materials), JSON.stringify(i.techniques),
        i.price ?? null, i.sold ? 1 : 0, i.featured ? 1 : 0,
        JSON.stringify(i.tags), JSON.stringify(i.images),
        i.description, i.care_instructions, i.status,
        isDoll ? i.height_cm : null,
        isDoll ? (i.weight_g ?? null) : null,
        !isDoll ? i.dimensions : null,
        !isDoll ? (i.pattern_difficulty ?? null) : null,
        !isDoll ? (i.yarn_weight ?? null) : null,
        !isDoll ? (i.hook_size ?? null) : null
      );
    }
  });
  upsertItems(allItems);

  // ── Seed site config as key-value pairs ────────────

  console.log("📝 Seeding site configuration...");
  const upsertConfig = sqlite.prepare(`
    INSERT INTO site_config (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);

  const configTransaction = sqlite.transaction((cfg: SiteConfig) => {
    upsertConfig.run("site", JSON.stringify(cfg.site));
    upsertConfig.run("artist", JSON.stringify(cfg.artist));
    upsertConfig.run("navigation", JSON.stringify(cfg.navigation));
    upsertConfig.run("homepage", JSON.stringify(cfg.homepage));
    upsertConfig.run("seo", JSON.stringify(cfg.seo));
  });
  configTransaction(siteConfig);

  // ── Seed admin user from environment ───────────────

  const adminUsername = process.env.ADMIN_USERNAME || "admin";
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminPassword) {
    console.log("🔐 Seeding admin user...");
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    const now = new Date().toISOString();

    sqlite.prepare(`
      INSERT INTO users (username, password_hash, created_at) VALUES (?, ?, ?)
      ON CONFLICT(username) DO UPDATE SET password_hash = excluded.password_hash
    `).run(adminUsername, passwordHash, now);

    console.log(`   Username: ${adminUsername}`);
  } else {
    console.log("⚠️  ADMIN_PASSWORD not set — skipping admin user creation.");
    console.log("   Set ADMIN_PASSWORD in .env.local to create the admin account.");
  }

  console.log("✅ Seed complete!");
  sqlite.close();
}

main().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
