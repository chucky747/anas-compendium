import Link from "next/link";
import { Pencil, Trash2, Plus } from "lucide-react";
import { DeleteButton } from "@/components/admin/DeleteButton";

export interface Column<T> {
  header: string;
  /** Key or function to extract display value from row. */
  accessor: keyof T | ((row: T) => string | number | React.ReactNode);
  /** Column width class (e.g., "w-24", "w-1/3"). */
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  /** Base edit URL — appends row id (e.g., "/admin/stories" → "/admin/stories/3/edit"). */
  editUrl?: string;
  /**
   * Optional per-row edit href generator. When provided, overrides `editUrl`
   * for the edit link. Called with the row, should return the full href.
   * Used for the live editor: `editHref: (row) => `/${row.slug}?edit``.
   */
  editHref?: (row: T) => string;
  /** Called when delete is clicked. Pass row so parent can manage state. */
  onDelete?: (row: T) => void;
  /**
   * Server action for deleting a row by ID. When provided, renders a
   * DeleteButton (client component) that shows a confirmation dialog,
   * calls this action, and refreshes the page on success.
   * Preferred over `onDelete` for server-component callers.
   */
  deleteAction?: (id: number) => Promise<void>;
  /** Empty state message. */
  emptyMessage?: string;
  /** Link for creating a new item (shows when table is empty). */
  createUrl?: string;
  createLabel?: string;
}

/** Status badge color map. */
const statusBadge: Record<string, string> = {
  published:
    "bg-emerald-50 text-emerald-700 border-emerald-200",
  draft: "bg-gray-50 text-gray-600 border-gray-200",
  sold: "bg-amber-50 text-amber-700 border-amber-200",
};

/**
 * Generic data table component for admin list views.
 * Renders columns, optional edit/delete actions, status badges, and empty state.
 */
export function DataTable<T extends { id: number; status?: string }>({
  columns,
  rows,
  editUrl,
  editHref,
  onDelete,
  deleteAction,
  emptyMessage = "No items found.",
  createUrl,
  createLabel = "Create New",
}: DataTableProps<T>) {
  if (rows.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-lg border border-[var(--admin-border)]">
        <p className="text-sm text-gray-500 mb-3">
          {emptyMessage}
        </p>
        {createUrl && (
          <Link
            href={createUrl}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--admin-accent)] px-4 py-2
                       text-sm font-medium text-white hover:bg-[var(--admin-accent-hover)] transition-colors"
          >
            <Plus className="h-4 w-4" />
            {createLabel}
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-[var(--admin-border)] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--admin-border)] bg-[var(--admin-bg-alt)]">
              {columns.map((col) => (
                <th
                  key={col.header}
                  className={`px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider ${col.className ?? ""}`}
                >
                  {col.header}
                </th>
              ))}
              {(editUrl || editHref || onDelete || deleteAction) && (
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider w-24">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--admin-border)]">
            {rows.map((row) => (
              <tr
                key={row.id}
                className="hover:bg-[var(--admin-bg-alt)]/80 transition-colors"
              >
                {columns.map((col) => (
                  <td
                    key={col.header}
                    className={`px-4 py-3 text-gray-900 ${col.className ?? ""}`}
                  >
                    {col.header === "Status" && row.status ? (
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadge[row.status] ?? statusBadge.draft}`}
                      >
                        {row.status}
                      </span>
                    ) : typeof col.accessor === "function" ? (
                      col.accessor(row)
                    ) : (
                      String(row[col.accessor] ?? "")
                    )}
                  </td>
                ))}
                {(editUrl || editHref || onDelete || deleteAction) && (
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {(editUrl || editHref) && (
                        <Link
                          href={editHref ? editHref(row) : `${editUrl}/${row.id}/edit`}
                          className="p-1.5 rounded-md text-gray-500 hover:text-blue-600 hover:bg-[var(--admin-accent)]/10 transition-colors"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                      )}
                      {deleteAction && (
                        <DeleteButton id={row.id} deleteAction={deleteAction} />
                      )}
                      {onDelete && !deleteAction && (
                        <button
                          type="button"
                          onClick={() => onDelete(row)}
                          className="p-1.5 rounded-md text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
