import Link from "next/link";
import { db } from "@/lib/db";
import { stories } from "../../../../drizzle/schema";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { deleteStory } from "@/lib/actions/stories";
import { Plus } from "lucide-react";

/** Pages using better-sqlite3 cannot be statically prerendered. */
export const dynamic = "force-dynamic";

/** Row type for the stories DataTable. */
interface StoryRow {
  id: number;
  title: string;
  slug: string;
  status: string;
  publishedDate: string;
}

const columns: Column<StoryRow>[] = [
  { header: "Title", accessor: "title" },
  { header: "Slug", accessor: "slug" },
  { header: "Status", accessor: (row) => row.status },
  { header: "Published", accessor: "publishedDate" },
];

/**
 * Admin stories list — shows ALL stories (including drafts).
 * Uses a direct DB query (not the public config cache) so drafts are visible.
 */
export default async function AdminStoriesPage() {
  const rows: StoryRow[] = db.select().from(stories).all();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-black">
          Stories
        </h1>
        <Link
          href="/admin/stories/new"
          className="inline-flex items-center gap-1.5 rounded-md bg-[var(--admin-accent)] px-4 py-2
                     text-sm font-medium text-white hover:bg-[var(--admin-accent-hover)] transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Story
        </Link>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        deleteAction={deleteStory}
        editUrl="/admin/stories"
        createUrl="/admin/stories/new"
        emptyMessage="No stories yet. Create your first story to get started."
      />
    </div>
  );
}
