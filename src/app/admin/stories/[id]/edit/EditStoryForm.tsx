"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  updateStory,
  deleteStory,
  type StoryFormState,
} from "@/lib/actions/stories";
import { FormField } from "@/components/admin/FormField";
import { TagInput } from "@/components/admin/TagInput";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { useFormDraft } from "@/components/admin/useFormDraft";
import { DraftPrompt } from "@/components/admin/DraftPrompt";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Trash2 } from "lucide-react";
import Link from "next/link";

interface EditStoryFormProps {
  story: {
    id: number;
    title: string;
    slug: string;
    ageRangeMin: number;
    ageRangeMax: number;
    publishedDate: string;
    featured: boolean;
    tags: string[];
    heroImage: string;
    thumbnail: string;
    summary: string;
    content: string;
    status: string;
  };
}

const initialState: StoryFormState = {};

/**
 * Client-side edit form for stories.
 * Pre-populated with existing story data via props.
 * Preserves form state on validation failure and auto-saves drafts.
 */
export function EditStoryForm({ story }: EditStoryFormProps) {
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [restoredValues, setRestoredValues] = useState<Record<string, string> | null>(null);

  const storageKey = `admin:draft:story:edit:${story.id}`;

  const updateWithId = updateStory.bind(null, story.id);
  const [state, formAction, isPending] = useActionState(
    updateWithId,
    initialState,
  );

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
    await deleteStory(story.id);
  }

  // Merge: story props ← restore values ← validation values
  const vals = restoredValues ?? state.values ?? {};
  const dv = (key: keyof typeof vals, fallback: string) => (vals[key] as string) ?? fallback;

  return (
    <>
      <DraftPrompt open={hasDraft} onLoad={loadDraft} onDiscard={discardDraft} />

      <div className="flex justify-end mb-6">
        <button
          type="button"
          onClick={() => setShowDelete(true)}
          className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 transition-colors"
        >
          <Trash2 className="h-4 w-4" />
          Delete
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
            <FormField label="Title" name="title" required defaultValue={dv("title", story.title)} error={state.errors?.title?.[0]} />
            <FormField label="Slug" name="slug" required defaultValue={dv("slug", story.slug)} error={state.errors?.slug?.[0]} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <FormField label="Age Range Min" name="ageRangeMin" type="number" defaultValue={dv("ageRangeMin", String(story.ageRangeMin))} error={state.errors?.ageRangeMin?.[0]} />
            <FormField label="Age Range Max" name="ageRangeMax" type="number" defaultValue={dv("ageRangeMax", String(story.ageRangeMax))} error={state.errors?.ageRangeMax?.[0]} />
            <FormField label="Published Date" name="publishedDate" type="date" defaultValue={dv("publishedDate", story.publishedDate)} error={state.errors?.publishedDate?.[0]} />
          </div>
          <FormField label="Summary" name="summary" type="textarea" rows={3} required defaultValue={dv("summary", story.summary)} error={state.errors?.summary?.[0]} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField label="Status" name="status" type="select" defaultValue={dv("status", story.status)} options={[
              { value: "draft", label: "Draft" },
              { value: "published", label: "Published" },
            ]} error={state.errors?.status?.[0]} />
            <div className="flex items-end pb-0.5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="featured" value="true" defaultChecked={vals.featured !== undefined ? vals.featured === "true" : story.featured} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-[var(--admin-accent)]" />
                <span className="text-sm font-medium text-gray-900">Featured Story</span>
              </label>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
          <h2 className="text-lg font-semibold text-black">Images</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <ImageUpload name="heroImage" label="Hero Image" defaultValue={dv("heroImage", story.heroImage)} error={state.errors?.heroImage?.[0]} />
            <ImageUpload name="thumbnail" label="Thumbnail" defaultValue={dv("thumbnail", story.thumbnail)} error={state.errors?.thumbnail?.[0]} />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
          <h2 className="text-lg font-semibold text-black">Content</h2>
          <RichTextEditor name="content" label="Story Content" defaultValue={dv("content", story.content)} error={state.errors?.content?.[0]} />
        </div>

        <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
          <h2 className="text-lg font-semibold text-black">Tags</h2>
          <TagInput name="tags" label="Tags" defaultValue={vals.tags ? vals.tags.split("\n").filter(Boolean) : story.tags} />
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={isPending} className="rounded-md bg-[var(--admin-accent)] px-6 py-2.5 text-sm font-medium text-white hover:bg-[var(--admin-accent-hover)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            {isPending ? "Saving..." : "Save Changes"}
          </button>
          <Link href="/admin/stories" className="rounded-md border border-[var(--admin-border)] px-6 py-2.5 text-sm font-medium text-gray-900 hover:bg-gray-50 transition-colors">
            Cancel
          </Link>
        </div>
      </form>

      <ConfirmDialog
        open={showDelete}
        title="Delete Story"
        message={`Are you sure you want to delete "${story.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
        isPending={deleting}
      />
    </>
  );
}
