/**
 * SpecsBlockConfig — Edit form for Specs block (key-value table).
 */
"use client";

import { Plus, Trash2 } from "lucide-react";
import type { SpecsBlockData } from "@/lib/blocks";

interface SpecsBlockConfigProps {
  data: SpecsBlockData;
  onChange: (data: Record<string, unknown>) => void;
}

export function SpecsBlockConfig({ data, onChange }: SpecsBlockConfigProps) {
  const rows = data.rows || [];

  function updateRow(index: number, field: "key" | "value", val: string) {
    const newRows = rows.map((row, i) =>
      i === index ? { ...row, [field]: val } : row,
    );
    onChange({ rows: newRows });
  }

  function addRow() {
    onChange({ rows: [...rows, { key: "", value: "" }] });
  }

  function removeRow(index: number) {
    onChange({ rows: rows.filter((_, i) => i !== index) });
  }

  return (
    <div className="space-y-3">
      {rows.map((row, i) => (
        <div key={i} className="flex items-start gap-3 bg-white rounded-md border border-gray-200 p-3">
          <div className="flex-1 space-y-2">
            <input
              type="text"
              value={row.key}
              onChange={(e) => updateRow(i, "key", e.target.value)}
              placeholder="Specification name"
              className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] focus:border-transparent"
            />
            <input
              type="text"
              value={row.value}
              onChange={(e) => updateRow(i, "value", e.target.value)}
              placeholder="Value"
              className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] focus:border-transparent"
            />
          </div>
          <button
            type="button"
            onClick={() => removeRow(i)}
            className="text-gray-400 hover:text-red-500 transition-colors p-1 mt-1"
            aria-label="Remove row"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={addRow}
        className="inline-flex items-center gap-1.5 text-sm text-[var(--admin-accent)] hover:text-[var(--admin-accent-hover)] transition-colors"
      >
        <Plus className="h-4 w-4" /> Add Row
      </button>
    </div>
  );
}
