"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createStory, type StoryFormState } from "@/lib/actions/stories";
import { FormField } from "@/components/admin/FormField";
import { TagInput } from "@/components/admin/TagInput";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { useFormDraft } from "@/components/admin/useFormDraft";
import { DraftPrompt } from "@/components/admin/DraftPrompt";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

const STORAGE_KEY = "admin:draft:story:new";
const initialState: StoryFormState = {};

/**
 * New story form — all fields for creating a story.
 * Uses React 19's useActionState for server-side validation.
 * Preserves form state on validation failure and auto-saves drafts.
 */
export default function NewStoryPage() {
  const [state, formAction, isPending] = useActionState(
    createStory,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const [restoredValues, setRestoredValues] = useState<Record<string, string> | null>(null);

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
    storageKey: STORAGE_KEY,
    onRestore: setRestoredValues,
  });

  // Register form ref immediately so unmount/beforeunload can access it
  useEffect(() => { registerForm(formRef.current); }, [registerForm]);

  // Periodic autosave every 5 seconds (skip while draft prompt is showing)
  useEffect(() => {
    if (hasDraft) return;
    const interval = setInterval(() => saveDraft(formRef.current), 5000);
    return () => clearInterval(interval);
  }, [saveDraft, hasDraft]);

  // Clear draft on successful submit
  useEffect(() => {
    const flag = sessionStorage.getItem(`${STORAGE_KEY}:submitted`);
    if (flag) {
      sessionStorage.removeItem(`${STORAGE_KEY}:submitted`);
      clearDraft();
    }
  }, [clearDraft]);

  const handleSubmit = () => {
    sessionStorage.setItem(`${STORAGE_KEY}:submitted`, "1");
  };

  // Merge restore values with state.values (restore takes precedence)
  const vals = restoredValues ?? state.values ?? {};
  const v = (key: string) => vals[key] as string | undefined;

  return (
    <div>
      <DraftPrompt open={hasDraft} onLoad={loadDraft} onDiscard={discardDraft} />

      <div className="flex items-center gap-4 mb-6">
        <Link
          href="/admin/stories"
          className="p-2 rounded-md text-gray-400 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-semibold text-black">New Story</h1>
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
            <FormField label="Title" name="title" required defaultValue={v("title")} error={state.errors?.title?.[0]} />
            <FormField label="Slug" name="slug" required defaultValue={v("slug")} error={state.errors?.slug?.[0]} help="URL-friendly version of the title. Auto-generated from title." />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <FormField label="Age Range Min" name="ageRangeMin" type="number" defaultValue={v("ageRangeMin")} error={state.errors?.ageRangeMin?.[0]} />
            <FormField label="Age Range Max" name="ageRangeMax" type="number" defaultValue={v("ageRangeMax")} error={state.errors?.ageRangeMax?.[0]} />
            <FormField
              label="Published Date"
              name="publishedDate"
              type="date"
              defaultValue={v("publishedDate") ?? new Date().toISOString().slice(0, 10)}
              error={state.errors?.publishedDate?.[0]}
            />
          </div>

          <FormField label="Summary" name="summary" type="textarea" rows={3} required defaultValue={v("summary")} error={state.errors?.summary?.[0]} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField label="Status" name="status" type="select" defaultValue={v("status") ?? "draft"} options={[
              { value: "draft", label: "Draft" },
              { value: "published", label: "Published" },
            ]} error={state.errors?.status?.[0]} />
            <div className="flex items-end pb-0.5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="featured" value="true" defaultChecked={v("featured") === "true"} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-[var(--admin-accent)]" />
                <span className="text-sm font-medium text-gray-900">Featured Story</span>
              </label>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
          <h2 className="text-lg font-semibold text-black">Images</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <ImageUpload name="heroImage" label="Hero Image" defaultValue={v("heroImage")} error={state.errors?.heroImage?.[0]} />
            <ImageUpload name="thumbnail" label="Thumbnail" defaultValue={v("thumbnail")} error={state.errors?.thumbnail?.[0]} />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
          <h2 className="text-lg font-semibold text-black">Content</h2>
          <RichTextEditor name="content" label="Story Content" defaultValue={v("content")} error={state.errors?.content?.[0]} />
        </div>

        <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
          <h2 className="text-lg font-semibold text-black">Tags</h2>
          <TagInput name="tags" label="Tags" defaultValue={v("tags") ? v("tags")!.split("\n").filter(Boolean) : undefined} placeholder="Add tags (e.g., bedtime, animals)..." />
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={isPending} className="rounded-md bg-[var(--admin-accent)] px-6 py-2.5 text-sm font-medium text-white hover:bg-[var(--admin-accent-hover)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            {isPending ? "Creating..." : "Create Story"}
          </button>
          <Link href="/admin/stories" className="rounded-md border border-[var(--admin-border)] px-6 py-2.5 text-sm font-medium text-gray-900 hover:bg-gray-50 transition-colors">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
