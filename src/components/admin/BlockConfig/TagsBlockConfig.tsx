/**
 * TagsBlockConfig — Edit form for Tags block (tag pills list).
 */
"use client";

import { TagInput } from "@/components/admin/TagInput";
import type { TagsBlockData } from "@/lib/blocks";

interface TagsBlockConfigProps {
  data: TagsBlockData;
  onChange: (data: Record<string, unknown>) => void;
}

export function TagsBlockConfig({ data, onChange }: TagsBlockConfigProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
      <TagInput
        name="block-tags"
        label="Add tags"
        defaultValue={data.items || []}
        onChange={(items) => onChange({ items })}
      />
    </div>
  );
}
