import Link from "next/link";
import { db } from "@/lib/db";
import { items } from "../../../../drizzle/schema";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { deleteItem } from "@/lib/actions/items";
import { Plus } from "lucide-react";

/** Pages using better-sqlite3 cannot be statically prerendered. */
export const dynamic = "force-dynamic";

interface ItemRow {
  id: number;
  title: string;
  slug: string;
  type: string;
  status: string;
}

const columns: Column<ItemRow>[] = [
  { header: "Title", accessor: "title" },
  { header: "Slug", accessor: "slug" },
  {
    header: "Type",
    accessor: (row) => (
      <span className="capitalize">{row.type}</span>
    ),
  },
  { header: "Status", accessor: (row) => row.status },
];

/**
 * Admin items list — shows ALL items (dolls + crochet, including drafts).
 */
export default async function AdminItemsPage() {
  const rows: ItemRow[] = db.select().from(items).all();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-black">
          Items
        </h1>
        <Link
          href="/admin/items/new"
          className="inline-flex items-center gap-1.5 rounded-md bg-[var(--admin-accent)] px-4 py-2
                     text-sm font-medium text-white hover:bg-[var(--admin-accent-hover)] transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Item
        </Link>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        deleteAction={deleteItem}
        editUrl="/admin/items"
        createUrl="/admin/items/new"
        emptyMessage="No items yet. Create your first doll or crochet piece."
      />
    </div>
  );
}
