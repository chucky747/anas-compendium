/**
 * SortableBlock — A single draggable block row within the PageBuilder.
 *
 * Renders a drag handle (grip), block type label + icon, expand/collapse toggle,
 * and delete button. When expanded, shows the matching BlockConfig editor form.
 */
"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { BLOCK_TYPE_LABELS } from "@/lib/blocks";
import type { PageBlock, HeroBlockData, GalleryBlockData, TextBlockData, SpecsBlockData, TagsBlockData, CTAButtonBlockData, CardsBlockData, EmbedBlockData } from "@/lib/blocks";
import { HeroBlockConfig } from "./BlockConfig/HeroBlockConfig";
import { GalleryBlockConfig } from "./BlockConfig/GalleryBlockConfig";
import { TextBlockConfig } from "./BlockConfig/TextBlockConfig";
import { SpecsBlockConfig } from "./BlockConfig/SpecsBlockConfig";
import { TagsBlockConfig } from "./BlockConfig/TagsBlockConfig";
import { CTAButtonBlockConfig } from "./BlockConfig/CTAButtonBlockConfig";
import { CardsBlockConfig } from "./BlockConfig/CardsBlockConfig";
import { EmbedBlockConfig } from "./BlockConfig/EmbedBlockConfig";

interface SortableBlockProps {
  block: PageBlock;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onUpdate: (data: Record<string, unknown>) => void;
  onRemove: () => void;
}

/**
 * SortableBlock — renders the drag handle, label bar, and expandable config panel.
 * Uses @dnd-kit/sortable for drag-and-drop reorder.
 */
export function SortableBlock({
  block,
  isExpanded,
  onToggleExpand,
  onUpdate,
  onRemove,
}: SortableBlockProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm overflow-hidden"
    >
      {/* Header bar */}
      <div className="flex items-center gap-3 px-4 py-3">
        {/* Drag handle */}
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="text-gray-400 hover:text-gray-600 transition-colors cursor-grab active:cursor-grabbing flex-shrink-0"
          aria-label="Drag to reorder"
        >
          <GripVertical className="h-5 w-5" />
        </button>

        {/* Expand/collapse toggle */}
        <button
          type="button"
          onClick={onToggleExpand}
          className="flex items-center gap-2 flex-1 min-w-0 text-left"
        >
          {isExpanded ? (
            <ChevronDown className="h-4 w-4 text-gray-400 flex-shrink-0" />
          ) : (
            <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
          )}
          <span className="text-sm font-medium text-gray-900">
            {BLOCK_TYPE_LABELS[block.type]}
          </span>
          <span className="text-xs text-gray-400 flex-shrink-0">
            ({getBlockSummary(block)})
          </span>
        </button>

        {/* Delete */}
        <button
          type="button"
          onClick={onRemove}
          className="text-gray-400 hover:text-red-500 transition-colors p-1 flex-shrink-0"
          aria-label={`Remove ${BLOCK_TYPE_LABELS[block.type]} block`}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* Expandable config panel */}
      {isExpanded && (
        <div className="border-t border-[var(--admin-border)] px-4 py-4 bg-gray-50/50">
          <BlockConfigSwitch block={block} onUpdate={onUpdate} />
        </div>
      )}
    </div>
  );
}

/** Route to the correct config form based on block type. */
function BlockConfigSwitch({
  block,
  onUpdate,
}: {
  block: PageBlock;
  onUpdate: (data: Record<string, unknown>) => void;
}) {
  switch (block.type) {
    case "hero":
      return <HeroBlockConfig data={block.data as HeroBlockData} onChange={onUpdate} />;
    case "gallery":
      return <GalleryBlockConfig data={block.data as GalleryBlockData} onChange={onUpdate} />;
    case "text":
      return <TextBlockConfig data={block.data as TextBlockData} onChange={onUpdate} />;
    case "specs":
      return <SpecsBlockConfig data={block.data as SpecsBlockData} onChange={onUpdate} />;
    case "tags":
      return <TagsBlockConfig data={block.data as TagsBlockData} onChange={onUpdate} />;
    case "cta":
      return <CTAButtonBlockConfig data={block.data as CTAButtonBlockData} onChange={onUpdate} />;
    case "cards":
      return <CardsBlockConfig data={block.data as CardsBlockData} onChange={onUpdate} />;
    case "embed":
      return <EmbedBlockConfig data={block.data as EmbedBlockData} onChange={onUpdate} />;
    default:
      return null;
  }
}

/** Generate a short summary string for the block header. */
function getBlockSummary(block: PageBlock): string {
  switch (block.type) {
    case "hero": {
      const d = block.data as HeroBlockData;
      return d.image ? "Image set" : "No image";
    }
    case "gallery": {
      const d = block.data as GalleryBlockData;
      return d.images?.length ? `${d.images.length} image(s)` : "Empty";
    }
    case "text": {
      const d = block.data as TextBlockData;
      return d.html ? `${d.html.replace(/<[^>]*>/g, "").slice(0, 40)}...` : "Empty";
    }
    case "specs": {
      const d = block.data as SpecsBlockData;
      return d.rows?.length ? `${d.rows.length} row(s)` : "Empty";
    }
    case "tags": {
      const d = block.data as TagsBlockData;
      return d.items?.length ? `${d.items.length} tag(s)` : "Empty";
    }
    case "cta": {
      const d = block.data as CTAButtonBlockData;
      return d.href || "No link";
    }
    case "cards": {
      const d = block.data as CardsBlockData;
      const type = d.type || "items";
      return d.ids?.length ? `${d.ids.length} ${type}` : "None selected";
    }
    case "embed": {
      const d = block.data as EmbedBlockData;
      return d.html ? "Code set" : "Empty";
    }
    default:
      return "";
  }
}
