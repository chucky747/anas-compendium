"use client";

import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

interface DeleteButtonProps {
  /** The row's database ID, passed to the server action. */
  id: number;
  /** A "use server" delete action: takes the row ID and returns void. */
  deleteAction: (id: number) => Promise<void>;
}

/**
 * Thin client wrapper around a server-action delete call.
 * Shows a browser confirm dialog, calls the server action on confirm,
 * and refreshes the router so the parent DataTable re-fetches its rows.
 *
 * Used inside the DataTable Actions column alongside the edit link.
 */
export function DeleteButton({ id, deleteAction }: DeleteButtonProps) {
  const router = useRouter();

  async function handleClick() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this item? This action cannot be undone."
    );
    if (!confirmed) return;

    try {
      await deleteAction(id);
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "Failed to delete item."
      );
      return;
    }

    // Refresh the current route so the DataTable re-fetches from the server.
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="p-1.5 rounded-md text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
      title="Delete"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
