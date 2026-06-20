import { db } from "@/lib/db";
import { pages } from "../../../../../../drizzle/schema";
import { eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";

/** Pages using better-sqlite3 cannot be statically prerendered. */
export const dynamic = "force-dynamic";

interface PageParams {
  params: Promise<{ id: string }>;
}

/**
 * Redirect to the WordPress-style live editor at /[slug]?edit.
 * Legacy route — preserved for existing bookmarks and links.
 */
export default async function EditPagePage({ params }: PageParams) {
  const { id } = await params;
  const page = db.select({ slug: pages.slug }).from(pages).where(eq(pages.id, Number(id))).get();
  if (!page) notFound();

  redirect(`/${page.slug}?edit`);
}
