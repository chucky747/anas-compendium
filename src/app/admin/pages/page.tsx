import { db } from "@/lib/db";
import { pages } from "../../../../drizzle/schema";
import { DataTable } from "@/components/admin/DataTable";
import { deletePage } from "@/lib/actions/pages";
import { Plus } from "lucide-react";
import Link from "next/link";
import type { Column } from "@/components/admin/DataTable";

/** Pages using better-sqlite3 cannot be statically prerendered. */
export const dynamic = "force-dynamic";

/**
 * Admin pages list — shows all custom pages with status badges.
 */
export default function AdminPagesPage() {
  const allPages = db.select().from(pages).all();

  const columns: Column<typeof allPages[number]>[] = [
    { header: "Title", accessor: "title" },
    { header: "Slug", accessor: (row) => `/${row.slug}` },
    {
      header: "Status",
      accessor: (row) => (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${
            row.status === "published"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-gray-50 text-gray-600 border-gray-200"
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      header: "Last Updated",
      accessor: (row) => new Date(row.updatedAt).toLocaleDateString(),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-black">Pages</h1>
        <Link
          href="/admin/pages/new"
          className="inline-flex items-center gap-1.5 rounded-md bg-[var(--admin-accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--admin-accent-hover)] transition-colors"
        >
          <Plus className="h-4 w-4" /> New Page
        </Link>
      </div>
      <DataTable
        columns={columns}
        rows={allPages}
        deleteAction={deletePage}
        editUrl="/admin/pages"
        editHref={(row) => `/${row.slug}?edit`}
        emptyMessage="No pages yet."
        createUrl="/admin/pages/new"
        createLabel="Create your first page"
      />
    </div>
  );
}
