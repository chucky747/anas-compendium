/**
 * TextBlockConfig — Edit form for Text block (TipTap rich text).
 */
"use client";

import { RichTextEditor } from "@/components/admin/RichTextEditor";
import type { TextBlockData } from "@/lib/blocks";

interface TextBlockConfigProps {
  data: TextBlockData;
  onChange: (data: Record<string, unknown>) => void;
}

export function TextBlockConfig({ data, onChange }: TextBlockConfigProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">Rich Text Content</label>
      <RichTextEditor
        name="text-block-content"
        label="Content"
        defaultValue={data.html || ""}
        onChange={(html) => onChange({ html })}
      />
    </div>
  );
}
