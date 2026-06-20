/**
 * GET /admin/api/search — Search stories/items by title for the Card block config.
 *
 * Query params:
 *   q    — search query (min 2 chars)
 *   type — "stories" | "items"
 *   ids  — comma-separated list of IDs to fetch by (overrides q)
 *
 * Returns { results: { id: number; title: string }[] }
 */
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { stories, items } from "../../../../../drizzle/schema";
import { like, inArray } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";
  const type = searchParams.get("type") || "items";
  const idsRaw = searchParams.get("ids") || "";

  // Fetch by IDs
  if (idsRaw) {
    const ids = idsRaw.split(",").map(Number).filter(Boolean);
    if (ids.length === 0) return NextResponse.json({ results: [] });

    if (type === "stories") {
      const rows = db
        .select({ id: stories.id, title: stories.title })
        .from(stories)
        .where(inArray(stories.id, ids))
        .all();
      return NextResponse.json({ results: rows });
    }

    const rows = db
      .select({ id: items.id, title: items.title })
      .from(items)
      .where(inArray(items.id, ids))
      .all();
    return NextResponse.json({ results: rows });
  }

  // Search by query
  if (query.length < 2) return NextResponse.json({ results: [] });

  const term = `%${query}%`;

  if (type === "stories") {
    const rows = db
      .select({ id: stories.id, title: stories.title })
      .from(stories)
      .where(like(stories.title, term))
      .limit(10)
      .all();
    return NextResponse.json({ results: rows });
  }

  const rows = db
    .select({ id: items.id, title: items.title })
    .from(items)
    .where(like(items.title, term))
    .limit(10)
    .all();
  return NextResponse.json({ results: rows });
}
