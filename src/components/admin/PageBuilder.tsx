/**
 * PageBuilder — Drag-and-drop canvas for arranging page content blocks.
 *
 * Uses @dnd-kit/core + @dnd-kit/sortable for reordering.
 * Each block is editable via a config panel.
 * A hidden input syncs the JSON blocks array to the form.
 */
"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { SortableBlock } from "./SortableBlock";
import { Plus } from "lucide-react";
import type { PageBlock, BlockType } from "@/lib/blocks";
import { BLOCK_TYPES, BLOCK_TYPE_LABELS, getDefaultBlockData } from "@/lib/blocks";

interface PageBuilderProps {
  /** Initial blocks from the page (empty array for new pages). */
  initialBlocks: PageBlock[];
  /** The name attribute for the hidden input that submits blocks JSON. */
  name?: string;
  /**
   * Optional callback called whenever the blocks array changes.
   * Used by LivePageEditor to sync blocks for the live preview panel.
   */
  onBlocksChange?: (blocks: PageBlock[]) => void;
}

/**
 * PageBuilder — full drag-and-drop block canvas with add/remove/edit/reorder.
 * Syncs state to a hidden <input> so the form submits block data as JSON.
 */
export function PageBuilder({ initialBlocks, name = "blocks", onBlocksChange }: PageBuilderProps) {
  const [blocks, setBlocks] = useState<PageBlock[]>(initialBlocks);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const addMenuRef = useRef<HTMLDivElement>(null);

  // Notify parent of block changes for live preview sync
  useEffect(() => {
    onBlocksChange?.(blocks);
  }, [blocks, onBlocksChange]);

  // Close add menu on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (addMenuRef.current && !addMenuRef.current.contains(e.target as Node)) {
        setShowAddMenu(false);
      }
    }
    if (showAddMenu) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showAddMenu]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  /** Reorder blocks after drag ends. */
  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setBlocks((prev) => {
      const oldIndex = prev.findIndex((b) => b.id === active.id);
      const newIndex = prev.findIndex((b) => b.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      const updated = [...prev];
      const [moved] = updated.splice(oldIndex, 1);
      if (!moved) return prev;
      updated.splice(newIndex, 0, moved);
      return updated.map((b, i) => ({ ...b, order: i }));
    });
  }, []);

  /** Add a new block of the given type at the end. */
  const addBlock = useCallback((type: BlockType) => {
    const newBlock: PageBlock = {
      id: crypto.randomUUID(),
      type,
      order: blocks.length,
      data: getDefaultBlockData(type),
    };
    setBlocks((prev) => [...prev, newBlock]);
    setExpandedId(newBlock.id); // auto-expand for editing
    setShowAddMenu(false);
  }, [blocks.length]);

  /** Remove a block by ID. */
  const removeBlock = useCallback((id: string) => {
    setBlocks((prev) => {
      const filtered = prev.filter((b) => b.id !== id);
      return filtered.map((b, i) => ({ ...b, order: i }));
    });
    if (expandedId === id) setExpandedId(null);
  }, [expandedId]);

  /** Update a block's data (from config form). */
  const updateBlock = useCallback((id: string, data: Record<string, unknown>) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, data: { ...b.data, ...data } } : b))
    );
  }, []);

  const toggleExpanded = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-4">
      {/* Hidden input to submit blocks as JSON */}
      <input type="hidden" name={name} value={JSON.stringify(blocks)} />

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          {blocks.length === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-[var(--admin-border)] p-12 text-center text-gray-400">
              <p className="mb-2">No blocks yet</p>
              <p className="text-sm">Click &quot;Add Block&quot; to start building your page.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {blocks.map((block) => (
                <SortableBlock
                  key={block.id}
                  block={block}
                  isExpanded={expandedId === block.id}
                  onToggleExpand={() => toggleExpanded(block.id)}
                  onUpdate={(data) => updateBlock(block.id, data)}
                  onRemove={() => removeBlock(block.id)}
                />
              ))}
            </div>
          )}
        </SortableContext>
      </DndContext>

      {/* Add Block button + dropdown */}
      <div className="relative" ref={addMenuRef}>
        <button
          type="button"
          onClick={() => setShowAddMenu(!showAddMenu)}
          className="inline-flex items-center gap-2 rounded-lg border-2 border-dashed border-[var(--admin-border)] px-5 py-3 text-sm font-medium text-gray-500 hover:border-[var(--admin-accent)] hover:text-[var(--admin-accent)] transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Block
        </button>

        {showAddMenu && (
          <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg border border-[var(--admin-border)] shadow-lg z-50 py-1.5">
            {BLOCK_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => addBlock(type)}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left"
              >
                <span className="text-gray-400 w-5 h-5 flex items-center justify-center">
                  {/* Simple text-based icon fallback */}
                  <BlockIcon type={type} />
                </span>
                {BLOCK_TYPE_LABELS[type]}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Simple text icon fallback for block types in the add menu.
 * Lucide icons could be used here, but emoji keeps it simple.
 */
function BlockIcon({ type }: { type: BlockType }) {
  const icons: Record<BlockType, string> = {
    hero: "🖼",
    gallery: "🖼",
    text: "📝",
    specs: "📋",
    tags: "🏷",
    cta: "🔗",
    cards: "📦",
    embed: "💻",
  };
  return <span>{icons[type]}</span>;
}
