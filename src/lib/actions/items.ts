"use server";

import { db } from "@/lib/db";
import { items } from "../../../drizzle/schema";
import { eq } from "drizzle-orm";
import { itemSchema, type ItemInput } from "@/lib/validations";
import { getSession } from "@/lib/auth/session";
import { invalidateConfigCache } from "@/lib/config";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireAuth() {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");
  return session;
}

// ── Create ─────────────────────────────────────────────

export interface ItemFormState {
  errors?: Partial<Record<keyof ItemInput, string[]>>;
  message?: string;
  /** Submitted values preserved on validation failure so forms don't clear. */
  values?: Record<string, string>;
}

/**
 * Create a new item (doll or crochet). Discriminated by type field.
 */
export async function createItem(
  _prevState: ItemFormState,
  formData: FormData,
): Promise<ItemFormState> {
  await requireAuth();

  const raw = Object.fromEntries(formData.entries());
  // Extract array fields from FormData
  const materials = formData.getAll("materials[]") as string[];
  const techniques = formData.getAll("techniques[]") as string[];
  const tags = formData.getAll("tags[]") as string[];
  const images = formData.getAll("images[]") as string[];

  const parsed = itemSchema.safeParse({
    ...raw,
    materials,
    techniques,
    tags,
    images: images.map((src) => ({ src, alt: "" })),
    sold: raw.sold === "on" || raw.sold === "true",
    featured: raw.featured === "on" || raw.featured === "true",
    price: raw.price,
    heightCm: raw.heightCm,
    weightG: raw.weightG,
  });

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors as ItemFormState["errors"],
      values: Object.fromEntries(
        Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v.join("\n") : String(v ?? "")]),
      ),
    };
  }

  const data = parsed.data;
  db.insert(items)
    .values({
      slug: data.slug,
      title: data.title,
      type: data.type,
      category: data.category,
      materials: data.materials,
      techniques: data.techniques,
      price: data.price,
      sold: data.sold,
      featured: data.featured,
      tags: data.tags,
      images: data.images,
      description: data.description,
      careInstructions: data.careInstructions,
      status: data.status,
      heightCm: data.heightCm,
      weightG: data.weightG,
      dimensions: data.dimensions,
      patternDifficulty: data.patternDifficulty,
      yarnWeight: data.yarnWeight,
      hookSize: data.hookSize,
    })
    .run();

  invalidateConfigCache();
  revalidatePath("/admin/items");
  redirect("/admin/items");
}

// ── Update ─────────────────────────────────────────────

/**
 * Update an existing item.
 */
export async function updateItem(
  id: number,
  _prevState: ItemFormState,
  formData: FormData,
): Promise<ItemFormState> {
  await requireAuth();

  const raw = Object.fromEntries(formData.entries());
  const materials = formData.getAll("materials[]") as string[];
  const techniques = formData.getAll("techniques[]") as string[];
  const tags = formData.getAll("tags[]") as string[];
  const images = formData.getAll("images[]") as string[];

  const parsed = itemSchema.safeParse({
    ...raw,
    materials,
    techniques,
    tags,
    images: images.map((src) => ({ src, alt: "" })),
    sold: raw.sold === "on" || raw.sold === "true",
    featured: raw.featured === "on" || raw.featured === "true",
    price: raw.price,
    heightCm: raw.heightCm,
    weightG: raw.weightG,
  });

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors as ItemFormState["errors"],
      values: Object.fromEntries(
        Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v.join("\n") : String(v ?? "")]),
      ),
    };
  }

  const data = parsed.data;
  db.update(items)
    .set({
      slug: data.slug,
      title: data.title,
      type: data.type,
      category: data.category,
      materials: data.materials,
      techniques: data.techniques,
      price: data.price,
      sold: data.sold,
      featured: data.featured,
      tags: data.tags,
      images: data.images,
      description: data.description,
      careInstructions: data.careInstructions,
      status: data.status,
      heightCm: data.heightCm,
      weightG: data.weightG,
      dimensions: data.dimensions,
      patternDifficulty: data.patternDifficulty,
      yarnWeight: data.yarnWeight,
      hookSize: data.hookSize,
    })
    .where(eq(items.id, id))
    .run();

  invalidateConfigCache();
  revalidatePath("/admin/items");
  redirect("/admin/items");
}

// ── Delete ─────────────────────────────────────────────

/**
 * Delete an item by ID.
 */
export async function deleteItem(id: number): Promise<void> {
  await requireAuth();
  db.delete(items).where(eq(items.id, id)).run();
  invalidateConfigCache();
  revalidatePath("/admin/items");
  redirect("/admin/items");
}
