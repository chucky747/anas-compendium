"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { updatePage, deletePage, type PageFormState } from "@/lib/actions/pages";
import { FormField } from "@/components/admin/FormField";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { PageBuilder } from "@/components/admin/PageBuilder";
import { useFormDraft } from "@/components/admin/useFormDraft";
import { DraftPrompt } from "@/components/admin/DraftPrompt";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { parseBlocks } from "@/lib/blocks";
import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface EditPageFormProps {
  page: {
    id: number;
    slug: string;
    title: string;
    content: string;
    status: string;
    showInNav: boolean;
    blocks: string;
  };
}

const initialState: PageFormState = {};

/**
 * Client-side edit form for custom pages.
 * Preserves form state on validation failure and auto-saves drafts.
 */
export function EditPageForm({ page }: EditPageFormProps) {
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [restoredValues, setRestoredValues] = useState<Record<string, string> | null>(null);

  const storageKey = `admin:draft:page:edit:${page.id}`;

  const updateWithId = updatePage.bind(null, page.id);
  const [state, formAction, isPending] = useActionState(updateWithId, initialState);

  // Apply validation-preserved values to form fields on error
  useEffect(() => {
    if (state.values && formRef.current) {
      const form = formRef.current;
      for (const [name, value] of Object.entries(state.values)) {
        const el = form.elements.namedItem(name);
        if (!el) continue;
        if (el instanceof HTMLInputElement) {
          if (el.type === "checkbox") el.checked = value === "true";
          else el.defaultValue = value;
        } else if (el instanceof HTMLTextAreaElement) {
          el.defaultValue = value;
        } else if (el instanceof HTMLSelectElement) {
          el.value = value;
        }
      }
    }
  }, [state.values]);

  // Apply restored draft values to form fields (use value, not defaultValue)
  useEffect(() => {
    if (restoredValues && formRef.current) {
      const form = formRef.current;
      for (const [name, value] of Object.entries(restoredValues)) {
        const el = form.elements.namedItem(name);
        if (!el) continue;
        if (el instanceof HTMLInputElement) {
          if (el.type === "checkbox") el.checked = value === "true";
          else el.value = value;
        } else if (el instanceof HTMLTextAreaElement) {
          el.value = value;
        } else if (el instanceof HTMLSelectElement) {
          el.value = value;
        }
      }
    }
  }, [restoredValues]);

  // Draft autosave
  const { hasDraft, loadDraft, discardDraft, registerForm, saveDraft, clearDraft } = useFormDraft({
    storageKey,
    onRestore: setRestoredValues,
  });

  // Register form ref immediately so unmount/beforeunload can access it
  useEffect(() => { registerForm(formRef.current); }, [registerForm]);

  useEffect(() => {
    if (hasDraft) return;
    const interval = setInterval(() => saveDraft(formRef.current), 5000);
    return () => clearInterval(interval);
  }, [saveDraft, hasDraft]);

  useEffect(() => {
    const flag = sessionStorage.getItem(`${storageKey}:submitted`);
    if (flag) {
      sessionStorage.removeItem(`${storageKey}:submitted`);
      clearDraft();
    }
  }, [clearDraft, storageKey]);

  const handleSubmit = () => {
    sessionStorage.setItem(`${storageKey}:submitted`, "1");
  };

  async function handleDelete() {
    setDeleting(true);
    try {
      await deletePage(page.id);
      router.push("/admin/pages");
    } catch {
      setDeleting(false);
    }
  }

  // Merge: page props ← restore values ← validation values
  const vals = restoredValues ?? state.values ?? {};
  const dv = (key: keyof typeof vals, fallback: string) => (vals[key] as string) ?? fallback;

  return (
    <>
      <DraftPrompt open={hasDraft} onLoad={loadDraft} onDiscard={discardDraft} />

      <div className="flex justify-end mb-6">
        <button type="button" onClick={() => setShowDelete(true)} className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 transition-colors">
          <Trash2 className="h-4 w-4" /> Delete
        </button>
      </div>

      <form ref={formRef} action={formAction} onSubmit={handleSubmit} className="space-y-8 max-w-3xl">
        {state.message && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md px-4 py-3">
            {state.message}
          </div>
        )}

        <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
          <h2 className="text-lg font-semibold text-black">Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField label="Title" name="title" required defaultValue={dv("title", page.title)} error={state.errors?.title?.[0]} />
            <FormField label="Slug" name="slug" required defaultValue={dv("slug", page.slug)} error={state.errors?.slug?.[0]} />
          </div>
          <FormField label="Status" name="status" type="select" defaultValue={dv("status", page.status)} options={[
            { value: "draft", label: "Draft" },
            { value: "published", label: "Published" },
          ]} error={state.errors?.status?.[0]} />
          <FormField label="Show in navigation" name="showInNav" type="checkbox" defaultValue={dv("showInNav", String(page.showInNav))} error={state.errors?.showInNav?.[0]} />
        </div>

        <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
        <h2 className="text-lg font-semibold text-black">Page Builder</h2>
        <p className="text-sm text-gray-500">
          Add, remove, and rearrange content blocks to build your page.
        </p>
        <PageBuilder
          initialBlocks={parseBlocks(page.blocks)}
          name="blocks"
        />
      </div>

      <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
        <h2 className="text-lg font-semibold text-black">Legacy Content (HTML)</h2>
        <p className="text-sm text-gray-500">
          Rich text content that appears below the page builder blocks.
        </p>
        <RichTextEditor name="content" label="Page Content" defaultValue={dv("content", page.content)} error={state.errors?.content?.[0]} />
      </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={isPending} className="rounded-md bg-[var(--admin-accent)] px-6 py-2.5 text-sm font-medium text-white hover:bg-[var(--admin-accent-hover)] transition-colors disabled:opacity-50">
            {isPending ? "Saving..." : "Save Changes"}
          </button>
          <Link href="/admin/pages" className="rounded-md border border-[var(--admin-border)] px-6 py-2.5 text-sm font-medium text-gray-900 hover:bg-gray-50 transition-colors">
            Cancel
          </Link>
        </div>
      </form>

      <ConfirmDialog open={showDelete} title="Delete Page" message={`Are you sure you want to delete "${page.title}"? This action cannot be undone.`} confirmLabel="Delete" onConfirm={handleDelete} onCancel={() => setShowDelete(false)} isPending={deleting} />
    </>
  );
}
