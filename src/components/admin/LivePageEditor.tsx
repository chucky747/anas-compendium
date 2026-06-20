/**
 * LivePageEditor — WordPress-style live page editor.
 *
 * Three-zone layout:
 *   1. TOP BAR (dark): title input, publish/save buttons, exit link
 *   2. LEFT PANEL (380px): page settings + drag-and-drop PageBuilder
 *   3. RIGHT AREA (flex-1): live preview via BlockRenderer
 *
 * Blocks state is shared between PageBuilder (sidebar) and BlockRenderer (preview)
 * via an onBlocksChange callback on PageBuilder.
 */
"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { PageBuilder } from "./PageBuilder";
import { BlockRendererClient } from "@/components/blocks/BlockRendererClient";
import { savePageLive, type LiveSaveResult } from "@/lib/actions/pages";
import { Check, Loader2, ArrowLeft, Eye, EyeOff } from "lucide-react";
import type { PageBlock } from "@/lib/blocks";

export interface LivePageEditorProps {
  initialPage: {
    id: number;
    title: string;
    slug: string;
    content: string;
    status: "draft" | "published" | "sold";
    showInNav: boolean;
    blocks: PageBlock[];
  };
}

const LOCAL_STORAGE_PREFIX = "live-editor";

/**
 * Live page editor with admin bar, sidebar controls, and real-time preview.
 * Saves via `savePageLive` server action — does NOT redirect after save,
 * so the user stays on the edit page.
 */
export function LivePageEditor({ initialPage }: LivePageEditorProps) {
  const router = useRouter();

  // ---- Form state ----
  const [title, setTitle] = useState(initialPage.title);
  const [status, setStatus] = useState<"draft" | "published" | "sold">(initialPage.status);
  const [showInNav, setShowInNav] = useState(initialPage.showInNav);
  const [blocks, setBlocks] = useState<PageBlock[]>(initialPage.blocks);

  // Track unsaved changes for beforeunload
  const isDirty = useRef(false);

  // ---- Save state ----
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(null);

  // ---- Sidebar toggle ----
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Clear toast after 4 seconds
  useEffect(() => {
    if (toast) {
      toastTimer.current = setTimeout(() => setToast(null), 4000);
    }
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [toast]);

  // ---- Auto-save to localStorage ----
  const storageKey = `${LOCAL_STORAGE_PREFIX}:${initialPage.id}`;
  const saveTimer = useRef<ReturnType<typeof setInterval>>(null);

  // Restore from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const data = JSON.parse(stored);
        if (data.title !== undefined) setTitle(data.title);
        if (data.status !== undefined) setStatus(data.status);
        if (data.showInNav !== undefined) setShowInNav(data.showInNav);
        if (data.blocks !== undefined) setBlocks(data.blocks);
      }
    } catch {
      // Ignore corrupt localStorage
    }
  }, [storageKey]);

  // Auto-save every 5 seconds
  useEffect(() => {
    saveTimer.current = setInterval(() => {
      if (!isDirty.current) return;
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({ title, status, showInNav, blocks })
        );
        isDirty.current = false;
      } catch {
        // localStorage full or unavailable
      }
    }, 5000);
    return () => {
      if (saveTimer.current) clearInterval(saveTimer.current);
      // Final save on unmount
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({ title, status, showInNav, blocks })
        );
      } catch {
        // ignore
      }
    };
  }, [storageKey, title, status, showInNav, blocks]);

  // Mark dirty on any change
  useEffect(() => {
    isDirty.current = true;
  }, [title, status, showInNav, blocks]);

  // ---- beforeunload warning ----
  useEffect(() => {
    function warn(e: BeforeUnloadEvent) {
      if (isDirty.current) {
        e.preventDefault();
      }
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  // ---- Server save ----
  const handleSave = useCallback(async (newStatus?: "draft" | "published") => {
    setSaving(true);
    setToast(null);

    const formData = new FormData();
    formData.set("title", title);
    formData.set("slug", initialPage.slug);
    formData.set("content", initialPage.content);
    formData.set("status", newStatus ?? status);
    if (showInNav) formData.set("showInNav", "true");
    formData.set("blocks", JSON.stringify(blocks));

    try {
      const result: LiveSaveResult = await savePageLive(initialPage.id, formData);

      if (result.success) {
        setToast({ type: "success", message: result.message });
        isDirty.current = false;
        // If status changed, update local state
        if (newStatus) setStatus(newStatus);
        // Clear localStorage draft after successful server save
        try {
          localStorage.removeItem(storageKey);
        } catch {
          // ignore
        }
      } else {
        setToast({ type: "error", message: result.message });
        if (result.errors) {
          console.error("Validation errors:", result.errors);
        }
      }
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to save page",
      });
    } finally {
      setSaving(false);
    }
  }, [title, initialPage.slug, initialPage.content, status, showInNav, blocks, initialPage.id, storageKey]);

  // ---- Block change handler from PageBuilder ----
  const handleBlocksChange = useCallback((newBlocks: PageBlock[]) => {
    setBlocks(newBlocks);
  }, []);

  // ---- Exit editor ----
  const handleExit = () => {
    if (isDirty.current && !window.confirm("You have unsaved changes. Leave anyway?")) {
      return;
    }
    // Clear stored draft
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
    router.push("/admin/pages");
  };

  // Derive status for display
  const isPublished = status === "published";

  return (
    <div className="fixed inset-0 z-[200] flex flex-col bg-[var(--bg-primary)]">
      {/* ============================ TOP ADMIN BAR ============================ */}
      <header className="h-12 flex-shrink-0 bg-[#1d2327] text-white flex items-center gap-3 px-4 border-b border-white/10">
        {/* Exit button */}
        <button
          type="button"
          onClick={handleExit}
          className="flex items-center gap-1 text-zinc-400 hover:text-white transition-colors text-sm mr-1 flex-shrink-0"
          title="Exit editor"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Exit</span>
        </button>

        {/* Separator */}
        <div className="w-px h-5 bg-white/20 flex-shrink-0" />

        {/* Page title */}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="flex-1 min-w-0 bg-transparent text-white text-sm font-medium placeholder-zinc-500 outline-none border border-transparent hover:border-white/20 focus:border-white/40 rounded px-2 py-0.5 transition-colors"
          placeholder="Page title"
          maxLength={200}
        />

        {/* Status + ShowInNav */}
        <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
          <span className="text-xs text-zinc-400">Status:</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as "draft" | "published")}
            className="bg-white/10 text-white text-xs rounded px-2 py-1 border border-white/20 outline-none"
          >
            <option value="draft" className="text-gray-900">Draft</option>
            <option value="published" className="text-gray-900">Published</option>
          </select>

          <label className="flex items-center gap-1 text-xs text-zinc-400 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showInNav}
              onChange={(e) => setShowInNav(e.target.checked)}
              className="rounded border-white/30 bg-white/10 accent-[var(--admin-accent)]"
            />
            In Nav
          </label>
        </div>

        {/* Sidebar toggle */}
        <button
          type="button"
          onClick={() => setSidebarOpen((o) => !o)}
          className="text-zinc-400 hover:text-white transition-colors flex-shrink-0"
          title={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
        >
          {sidebarOpen ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>

        {/* Separator */}
        <div className="w-px h-5 bg-white/20 flex-shrink-0" />

        {/* Save buttons */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {!isPublished && (
            <button
              type="button"
              onClick={() => handleSave("draft")}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded px-3 py-1 text-xs font-medium bg-white/10 text-white hover:bg-white/20 transition-colors disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
              Save Draft
            </button>
          )}
          <button
            type="button"
            onClick={() => handleSave("published")}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded px-3 py-1 text-xs font-medium bg-[#2271b1] text-white hover:bg-[#135e96] transition-colors disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
            {isPublished ? "Update" : "Publish"}
          </button>
        </div>
      </header>

      {/* ============================ BODY: sidebar + preview ============================ */}
      <div className="flex-1 flex min-h-0">
        {/* ------ LEFT SIDEBAR ------ */}
        <aside
          className="flex-shrink-0 border-r border-[var(--border-color)] bg-[var(--admin-bg)] overflow-y-auto transition-all duration-200"
          style={{ width: sidebarOpen ? 380 : 0 }}
        >
          {sidebarOpen && (
            <div className="p-4 space-y-6 w-[380px]">
              {/* Page settings section */}
              <section className="space-y-4">
                <h3 className="text-sm font-semibold text-[var(--admin-text)] uppercase tracking-wider">
                  Page Settings
                </h3>

                {/* Title (already in top bar, repeat for convenience) */}
                <label className="block">
                  <span className="text-xs font-medium text-[var(--admin-text-secondary)]">Title</span>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mt-1 block w-full rounded border border-[var(--admin-border)] bg-white px-3 py-1.5 text-sm text-[var(--admin-text)] outline-none focus:border-[var(--admin-accent)] focus:ring-1 focus:ring-[var(--admin-accent)]"
                    maxLength={200}
                  />
                </label>

                {/* Slug (read-only — changing slugs is risky for live pages) */}
                <label className="block">
                  <span className="text-xs font-medium text-[var(--admin-text-secondary)]">Slug</span>
                  <input
                    type="text"
                    value={initialPage.slug}
                    disabled
                    className="mt-1 block w-full rounded border border-[var(--admin-border)] bg-gray-100 px-3 py-1.5 text-sm text-gray-500 cursor-not-allowed"
                  />
                  <span className="text-[10px] text-[var(--admin-text-secondary)] mt-0.5">
                    Slug cannot be changed in live editor. Use the admin pages list to rename.
                  </span>
                </label>

                {/* Status */}
                <label className="block">
                  <span className="text-xs font-medium text-[var(--admin-text-secondary)]">Status</span>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as "draft" | "published")}
                    className="mt-1 block w-full rounded border border-[var(--admin-border)] bg-white px-3 py-1.5 text-sm text-[var(--admin-text)] outline-none focus:border-[var(--admin-accent)] focus:ring-1 focus:ring-[var(--admin-accent)]"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </label>

                {/* Show in Navigation */}
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showInNav}
                    onChange={(e) => setShowInNav(e.target.checked)}
                    className="rounded border-[var(--admin-border)] accent-[var(--admin-accent)]"
                  />
                  <span className="text-sm text-[var(--admin-text)]">Show in navigation</span>
                </label>
              </section>

              {/* Divider */}
              <hr className="border-[var(--admin-border)]" />

              {/* Page builder section */}
              <section>
                <h3 className="text-sm font-semibold text-[var(--admin-text)] uppercase tracking-wider mb-3">
                  Content Blocks
                </h3>
                <PageBuilder
                  initialBlocks={blocks}
                  name="live-editor-blocks"
                  onBlocksChange={handleBlocksChange}
                />
              </section>
            </div>
          )}
        </aside>

        {/* ------ RIGHT PREVIEW AREA ------ */}
        <div className="flex-1 overflow-y-auto bg-[var(--bg-primary)]">
          <div className="max-w-screen-lg mx-auto px-4 py-12 sm:py-16 lg:py-20">
            {/* Live page title */}
            <h1 className="text-3xl sm:text-4xl font-bold font-[var(--font-heading)] text-[var(--text-primary)] mb-8">
              {title || "Untitled Page"}
            </h1>

            {/* Block-based content (live preview) */}
            <BlockRendererClient blocks={blocks} />

            {/* Empty state */}
            {blocks.length === 0 && (
              <p className="text-[var(--text-secondary)] italic">
                Add blocks in the sidebar to start building your page.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ============================ TOAST ============================ */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[250] rounded-lg shadow-lg px-5 py-3 text-sm font-medium flex items-center gap-2 transition-all animate-in slide-in-from-bottom-2 ${
            toast.type === "success"
              ? "bg-green-700 text-white"
              : "bg-red-600 text-white"
          }`}
        >
          {toast.type === "success" && <Check className="h-4 w-4" />}
          {toast.message}
          <button
            onClick={() => setToast(null)}
            className="ml-2 opacity-60 hover:opacity-100"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
