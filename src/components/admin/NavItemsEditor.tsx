"use client";

import { useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import type { NavigationItem } from "@/lib/content";

interface NavItemsEditorProps {
  initialItems: string; // JSON-encoded NavigationItem[]
}

/**
 * Client component for reordering navigation items with up/down buttons.
 * Stores the ordered list in a hidden input for form submission.
 */
export function NavItemsEditor({ initialItems }: NavItemsEditorProps) {
  const [items, setItems] = useState<NavigationItem[]>(() => {
    try {
      return JSON.parse(initialItems) as NavigationItem[];
    } catch {
      return [];
    }
  });

  function moveUp(index: number) {
    if (index === 0) return;
    setItems((prev) => {
      const next = [...prev];
      const temp = next[index - 1]!;
      next[index - 1] = next[index]!;
      next[index] = temp;
      return next;
    });
  }

  function moveDown(index: number) {
    if (index === items.length - 1) return;
    setItems((prev) => {
      const next = [...prev];
      const temp = next[index]!;
      next[index] = next[index + 1]!;
      next[index + 1] = temp;
      return next;
    });
  }

  const serialized = JSON.stringify(items);

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-black">Navigation</h2>
        </div>
        <p className="text-sm text-gray-500">
          No navigation items yet. Publish some pages to see them here.
        </p>
        <input type="hidden" name="nav_items" value={serialized} />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-black">Navigation Order</h2>
        <span className="text-xs text-gray-400">Use arrows to reorder</span>
      </div>
      <p className="text-sm text-gray-500">
        Drag items up or down to change the order they appear in the top navigation bar.
        Changes take effect after saving.
      </p>
      <div className="space-y-1 pt-2">
        {items.map((item, index) => (
          <div
            key={item.href}
            className="flex items-center gap-3 px-3 py-2 rounded-md bg-gray-50 border border-gray-100"
          >
            <div className="flex flex-col">
              <button
                type="button"
                onClick={() => moveUp(index)}
                disabled={index === 0}
                className="p-0.5 text-gray-400 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                aria-label={`Move ${item.label} up`}
              >
                <ChevronUp size={14} />
              </button>
              <button
                type="button"
                onClick={() => moveDown(index)}
                disabled={index === items.length - 1}
                className="p-0.5 text-gray-400 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                aria-label={`Move ${item.label} down`}
              >
                <ChevronDown size={14} />
              </button>
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-sm font-medium text-gray-900">{item.label}</span>
            </div>
            <span className="text-xs text-gray-400 truncate max-w-[40%]">
              {item.href}
            </span>
          </div>
        ))}
      </div>
      <input type="hidden" name="nav_items" value={serialized} />
    </div>
  );
}
