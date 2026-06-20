"use server";

import { db } from "@/lib/db";
import { pages } from "../../../drizzle/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { invalidateConfigCache } from "@/lib/config";
import { pageSchema } from "@/lib/validations";
import { z } from "zod";

/**
 * Generic server-action state for page forms.
 */
export interface PageFormState {
  message?: string;
  errors?: Record<string, string[]>;
  values?: Record<string, string>;
  /** When set, the client should navigate to this URL (used instead of redirect() for useActionState). */
  redirectTo?: string;
}

async function auth(): Promise<number> {
  const session = await getSession();
  if (!session) throw new Error("Not authenticated");
  return session.userId;
}

/**
 * Create a new custom page.
 */
export async function createPage(
  _prev: PageFormState,
  formData: FormData
): Promise<PageFormState> {
  try {
    await auth();

    const raw = {
      title: formData.get("title"),
      slug: formData.get("slug"),
      content: formData.get("content") ?? undefined,
      status: formData.get("status") ?? undefined,
      showInNav: formData.has("showInNav") ? "true" : "false",
      blocks: formData.get("blocks") ?? undefined,
    };

    const parsed = pageSchema.safeParse(raw);
    if (!parsed.success) {
      return {
        errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
        values: Object.fromEntries(
          Object.entries(raw).map(([k, v]) => [k, String(v ?? "")])
        ),
      };
    }

    db.insert(pages).values({
      title: parsed.data.title,
      slug: parsed.data.slug,
      content: parsed.data.content,
      status: parsed.data.status,
      showInNav: parsed.data.showInNav,
      blocks: parsed.data.blocks,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }).run();

    invalidateConfigCache();
    revalidatePath("/admin/pages");
    revalidatePath("/", "layout");

    // Return a redirect URL so the client-side useActionState handler
    // navigates to the live editor. `redirect()` doesn't work inside
    // useActionState because React catches the thrown NEXT_REDIRECT signal.
    return { redirectTo: `/${parsed.data.slug}?edit` };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { errors: err.flatten().fieldErrors as Record<string, string[]>, message: "Validation failed" };
    }
    return { message: err instanceof Error ? err.message : "Failed to create page" };
  }
}

/**
 * Update an existing custom page.
 */
export async function updatePage(
  id: number,
  _prev: PageFormState,
  formData: FormData
): Promise<PageFormState> {
  try {
    await auth();

    const raw = {
      title: formData.get("title"),
      slug: formData.get("slug"),
      content: formData.get("content") ?? undefined,
      status: formData.get("status") ?? undefined,
      showInNav: formData.has("showInNav") ? "true" : "false",
      blocks: formData.get("blocks") ?? undefined,
    };

    const parsed = pageSchema.safeParse(raw);
    if (!parsed.success) {
      return {
        errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
        values: Object.fromEntries(
          Object.entries(raw).map(([k, v]) => [k, String(v ?? "")])
        ),
      };
    }

    db.update(pages)
      .set({
        title: parsed.data.title,
        slug: parsed.data.slug,
        content: parsed.data.content,
        status: parsed.data.status,
        showInNav: parsed.data.showInNav,
        blocks: parsed.data.blocks,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(pages.id, id))
      .run();

    invalidateConfigCache();
    revalidatePath("/admin/pages");
    revalidatePath("/", "layout");
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { errors: err.flatten().fieldErrors as Record<string, string[]>, message: "Validation failed" };
    }
    return { message: err instanceof Error ? err.message : "Failed to update page" };
  }
  redirect("/admin/pages");
}

/**
 * Delete a custom page. Not a form action — called directly with the page ID.
 */
export async function deletePage(id: number): Promise<void> {
  try {
    await auth();
    db.delete(pages).where(eq(pages.id, id)).run();
    invalidateConfigCache();
    revalidatePath("/admin/pages");
    revalidatePath("/", "layout");
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : "Failed to delete page");
  }
}

/** Return type for live-editor save — no redirect, client handles toast. */
export interface LiveSaveResult {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

/**
 * Save a page from the live editor. Same validation as updatePage,
 * but returns a result object instead of redirecting.
 * Used by LivePageEditor so the user stays on the edit page after saving.
 */
export async function savePageLive(
  id: number,
  formData: FormData
): Promise<LiveSaveResult> {
  try {
    await auth();

    const raw = {
      title: formData.get("title"),
      slug: formData.get("slug"),
      content: formData.get("content"),
      status: formData.get("status"),
      showInNav: formData.has("showInNav") ? "true" : "false",
      blocks: formData.get("blocks"),
    };

    const parsed = pageSchema.safeParse(raw);
    if (!parsed.success) {
      return {
        success: false,
        message: "Please fix the validation errors below",
        errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    db.update(pages)
      .set({
        title: parsed.data.title,
        slug: parsed.data.slug,
        content: parsed.data.content,
        status: parsed.data.status,
        showInNav: parsed.data.showInNav,
        blocks: parsed.data.blocks,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(pages.id, id))
      .run();

    // Invalidate config cache so public pages pick up changes,
    // but DO NOT revalidate paths — the user is still editing live.
    invalidateConfigCache();

    return { success: true, message: "Page saved successfully" };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return {
        success: false,
        message: "Validation failed",
        errors: err.flatten().fieldErrors as Record<string, string[]>,
      };
    }
    return {
      success: false,
      message: err instanceof Error ? err.message : "Failed to save page",
    };
  }
}
