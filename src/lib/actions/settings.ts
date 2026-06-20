"use server";

import { db } from "@/lib/db";
import { siteConfig } from "../../../drizzle/schema";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/session";
import { siteConfigInputSchema } from "@/lib/validations";
import { invalidateConfigCache } from "@/lib/config";
import { eq } from "drizzle-orm";
import { z } from "zod";

/**
 * Generic server-action state for settings form.
 */
export interface SettingsFormState {
  message?: string;
  errors?: Record<string, string[]>;
}

async function auth(): Promise<number> {
  const session = await getSession();
  if (!session) throw new Error("Not authenticated");
  return session.userId;
}

/**
 * Helper: upsert a single key-value pair into site_config.
 */
function upsertConfigValue(key: string, value: string): void {
  const existing = db.select().from(siteConfig).where(eq(siteConfig.key, key)).get();
  if (existing) {
    db.update(siteConfig).set({ value }).where(eq(siteConfig.key, key)).run();
  } else {
    db.insert(siteConfig).values({ key, value }).run();
  }
}

/**
 * Save site config. Receives flat form fields, serializes to JSON per section.
 */
export async function saveSiteConfig(
  _prev: SettingsFormState,
  formData: FormData
): Promise<SettingsFormState> {
  try {
    await auth();

    const raw = {
      site_name: formData.get("site_name"),
      site_tagline: formData.get("site_tagline"),
      site_description: formData.get("site_description"),
      artist_name: formData.get("artist_name"),
      artist_bio: formData.get("artist_bio"),
      artist_photo: formData.get("artist_photo"),
      artist_contactEmail: formData.get("artist_contactEmail"),
      artist_instagram: formData.get("artist_instagram"),
      artist_etsy: formData.get("artist_etsy"),
      artist_website: formData.get("artist_website"),
      footer_tagline: formData.get("footer_tagline"),
      footer_copyrightText: formData.get("footer_copyrightText"),
    };

    const parsed = siteConfigInputSchema.safeParse(raw);
    if (!parsed.success) {
      return {
        errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
        message: "Please fix the validation errors below",
      };
    }

    const data = parsed.data;

    // Serialize back to JSON-per-section (matching seed format)
    const siteSection = JSON.stringify({
      name: data.site_name,
      tagline: data.site_tagline,
      description: data.site_description,
    });

    const artistSection = JSON.stringify({
      name: data.artist_name,
      bio: data.artist_bio,
      photo: data.artist_photo,
      contact_email: data.artist_contactEmail,
      social: {
        instagram: data.artist_instagram,
        etsy: data.artist_etsy,
        website: data.artist_website,
      },
    });

    const footerSection = JSON.stringify({
      tagline: data.footer_tagline,
      copyrightText: data.footer_copyrightText,
    });

    // Navigation order: parse and validate the JSON from the NavItemsEditor
    const navItemsRaw = formData.get("nav_items");
    if (navItemsRaw && typeof navItemsRaw === "string") {
      try {
        const navItems = JSON.parse(navItemsRaw);
        if (Array.isArray(navItems) && navItems.every((i) => typeof i.label === "string" && typeof i.href === "string")) {
          const navSection = JSON.stringify({ main: navItems });
          upsertConfigValue("navigation", navSection);
        }
      } catch {
        // Invalid JSON — silently skip updating navigation
      }
    }

    upsertConfigValue("site", siteSection);
    upsertConfigValue("artist", artistSection);
    upsertConfigValue("footer", footerSection);

    invalidateConfigCache();
    revalidatePath("/");
    revalidatePath("/admin/settings");
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { errors: err.flatten().fieldErrors as Record<string, string[]> };
    }
    return { message: err instanceof Error ? err.message : "Failed to save settings" };
  }
  return { message: "Settings saved successfully" };
}
