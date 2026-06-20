import { db } from "@/lib/db";
import { stories, items, pages } from "../../../drizzle/schema";
import { eq } from "drizzle-orm";
import { StatCard } from "@/components/admin/StatCard";
import { BookOpen, Package, FileText, Star } from "lucide-react";
import Link from "next/link";

/** Pages using better-sqlite3 cannot be statically prerendered. */
export const dynamic = "force-dynamic";

/**
 * Admin dashboard — shows content counts and quick actions.
 * All data queried fresh from SQLite on every page load.
 */
export default async function AdminDashboard() {
  const [storyCount, itemCount, pageCount, featuredCount] = await Promise.all([
    db
      .select()
      .from(stories)
      .then((rows) => rows.length),
    db
      .select()
      .from(items)
      .then((rows) => rows.length),
    db
      .select()
      .from(pages)
      .then((rows) => rows.length),
    db
      .select()
      .from(stories)
      .where(eq(stories.featured, true))
      .then((rows) => rows.length),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-black mb-6">
        Dashboard
      </h1>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={<BookOpen className="h-5 w-5" />}
          count={storyCount}
          label="Stories"
          href="/admin/stories"
          color="blue"
        />
        <StatCard
          icon={<Package className="h-5 w-5" />}
          count={itemCount}
          label="Items"
          href="/admin/items"
          color="emerald"
        />
        <StatCard
          icon={<FileText className="h-5 w-5" />}
          count={pageCount}
          label="Custom Pages"
          href="/admin/pages"
          color="amber"
        />
        <StatCard
          icon={<Star className="h-5 w-5" />}
          count={featuredCount}
          label="Featured Stories"
          href="/admin/stories"
          color="rose"
        />
      </div>

      {/* Quick actions */}
      <h2 className="text-lg font-semibold text-black mb-3">
        Quick Actions
      </h2>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/admin/stories/new"
          className="inline-flex items-center gap-2 rounded-md bg-[var(--admin-accent)] px-4 py-2 text-sm
                     font-medium text-white hover:bg-[var(--admin-accent-hover)] transition-colors"
        >
          <BookOpen className="h-4 w-4" />
          New Story
        </Link>
        <Link
          href="/admin/items/new"
          className="inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm
                     font-medium text-white hover:bg-emerald-700 transition-colors"
        >
          <Package className="h-4 w-4" />
          New Item
        </Link>
        <Link
          href="/admin/pages/new"
          className="inline-flex items-center gap-2 rounded-md bg-amber-600 px-4 py-2 text-sm
                     font-medium text-white hover:bg-amber-700 transition-colors"
        >
          <FileText className="h-4 w-4" />
          New Page
        </Link>
      </div>
    </div>
  );
}
