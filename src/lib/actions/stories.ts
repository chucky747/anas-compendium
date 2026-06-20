"use server";

import { db } from "@/lib/db";
import { stories } from "../../../drizzle/schema";
import { eq } from "drizzle-orm";
import { storySchema, type StoryInput } from "@/lib/validations";
import { getSession } from "@/lib/auth/session";
import { invalidateConfigCache } from "@/lib/config";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

/**
 * Require authenticated session. Throws if not signed in.
 */
async function requireAuth() {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");
  return session;
}

// ── Create ─────────────────────────────────────────────

export interface StoryFormState {
  errors?: Partial<Record<keyof StoryInput, string[]>>;
  message?: string;
  /** Submitted values preserved on validation failure so forms don't clear. */
  values?: Record<string, string>;
}

/**
 * Create a new story. Validates with zod, inserts into DB, invalidates cache.
 */
export async function createStory(
  _prevState: StoryFormState,
  formData: FormData,
): Promise<StoryFormState> {
  await requireAuth();

  const raw = Object.fromEntries(formData.entries());
  // Parse tags from form array values
  const tags = formData.getAll("tags[]") as string[];
  // ImageUpload uses heroImage[]/thumbnail[] (array), get first value or empty string
  const heroImage = (formData.get("heroImage[]") as string) || (raw.heroImage as string) || "";
  const thumbnail = (formData.get("thumbnail[]") as string) || (raw.thumbnail as string) || "";

  const parsed = storySchema.safeParse({
    ...raw,
    heroImage,
    thumbnail,
    tags,
    featured: raw.featured === "on" || raw.featured === "true",
    ageRangeMin: raw.ageRangeMin,
    ageRangeMax: raw.ageRangeMax,
  });

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors as StoryFormState["errors"],
      values: Object.fromEntries(
        Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v.join("\n") : String(v ?? "")]),
      ),
    };
  }

  const data = parsed.data;
  db.insert(stories)
    .values({
      slug: data.slug,
      title: data.title,
      ageRangeMin: data.ageRangeMin,
      ageRangeMax: data.ageRangeMax,
      publishedDate: data.publishedDate,
      featured: data.featured,
      tags: data.tags,
      heroImage: data.heroImage,
      thumbnail: data.thumbnail,
      summary: data.summary,
      contentMdx: data.content,
      status: data.status,
    })
    .run();

  invalidateConfigCache();
  revalidatePath("/admin/stories");
  redirect("/admin/stories");
}

// ── Update ─────────────────────────────────────────────

/**
 * Update an existing story. Validates, updates DB, invalidates cache.
 */
export async function updateStory(
  id: number,
  _prevState: StoryFormState,
  formData: FormData,
): Promise<StoryFormState> {
  await requireAuth();

  const raw = Object.fromEntries(formData.entries());
  const tags = formData.getAll("tags[]") as string[];
  const heroImage = (formData.get("heroImage[]") as string) || (raw.heroImage as string) || "";
  const thumbnail = (formData.get("thumbnail[]") as string) || (raw.thumbnail as string) || "";

  const parsed = storySchema.safeParse({
    ...raw,
    heroImage,
    thumbnail,
    tags,
    featured: raw.featured === "on" || raw.featured === "true",
    ageRangeMin: raw.ageRangeMin,
    ageRangeMax: raw.ageRangeMax,
  });

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors as StoryFormState["errors"],
      values: Object.fromEntries(
        Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v.join("\n") : String(v ?? "")]),
      ),
    };
  }

  const data = parsed.data;
  db.update(stories)
    .set({
      slug: data.slug,
      title: data.title,
      ageRangeMin: data.ageRangeMin,
      ageRangeMax: data.ageRangeMax,
      publishedDate: data.publishedDate,
      featured: data.featured,
      tags: data.tags,
      heroImage: data.heroImage,
      thumbnail: data.thumbnail,
      summary: data.summary,
      contentMdx: data.content,
      status: data.status,
    })
    .where(eq(stories.id, id))
    .run();

  invalidateConfigCache();
  revalidatePath("/admin/stories");
  redirect("/admin/stories");
}

// ── Delete ─────────────────────────────────────────────

/**
 * Delete a story by ID. Requires auth, invalidates cache after.
 */
export async function deleteStory(id: number): Promise<void> {
  await requireAuth();
  db.delete(stories).where(eq(stories.id, id)).run();
  invalidateConfigCache();
  revalidatePath("/admin/stories");
  redirect("/admin/stories");
}
