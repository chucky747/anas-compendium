"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { updateItem, deleteItem, type ItemFormState } from "@/lib/actions/items";
import { FormField } from "@/components/admin/FormField";
import { TagInput } from "@/components/admin/TagInput";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { useFormDraft } from "@/components/admin/useFormDraft";
import { DraftPrompt } from "@/components/admin/DraftPrompt";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Trash2 } from "lucide-react";
import Link from "next/link";

interface EditItemFormProps {
  item: {
    id: number;
    slug: string;
    title: string;
    type: "doll" | "crochet";
    category: string;
    materials: string[];
    techniques: string[];
    price: number | null;
    sold: boolean;
    featured: boolean;
    tags: string[];
    images: { src: string; alt: string }[];
    description: string;
    careInstructions: string;
    status: string;
    heightCm: number | null;
    weightG: number | null;
    dimensions: string | null;
    patternDifficulty: string | null;
    yarnWeight: string | null;
    hookSize: string | null;
  };
}

const initialState: ItemFormState = {};

/**
 * Client-side edit form for items (dolls + crochet).
 * Preserves form state on validation failure and auto-saves drafts.
 */
export function EditItemForm({ item }: EditItemFormProps) {
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [restoredValues, setRestoredValues] = useState<Record<string, string> | null>(null);

  const storageKey = `admin:draft:item:edit:${item.id}`;

  const updateWithId = updateItem.bind(null, item.id);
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
    await deleteItem(item.id);
  }

  // Merge: item props ← restore values ← validation values
  const vals = restoredValues ?? state.values ?? {};
  const dv = (key: keyof typeof vals, fallback: string) => (vals[key] as string) ?? fallback;
  const currentType = (vals.type as string) ?? item.type;

  const imageDefaultValue = item.images.map((img) => img.src).join("\n");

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
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md px-4 py-3">{state.message}</div>
        )}

        <input type="hidden" name="type" value={currentType} />

        <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
          <h2 className="text-lg font-semibold text-black">Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField label="Title" name="title" required defaultValue={dv("title", item.title)} error={state.errors?.title?.[0]} />
            <FormField label="Slug" name="slug" required defaultValue={dv("slug", item.slug)} error={state.errors?.slug?.[0]} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField label="Category" name="category" required defaultValue={dv("category", item.category)} error={state.errors?.category?.[0]} />
            <FormField label="Price (USD)" name="price" type="number" defaultValue={dv("price", item.price != null ? String(item.price) : "")} error={state.errors?.price?.[0]} />
          </div>
          <FormField label="Description" name="description" type="textarea" rows={4} required defaultValue={dv("description", item.description)} error={state.errors?.description?.[0]} />
          <FormField label="Care Instructions" name="careInstructions" type="textarea" rows={2} defaultValue={dv("careInstructions", item.careInstructions)} error={state.errors?.careInstructions?.[0]} />

          {currentType === "doll" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormField label="Height (cm)" name="heightCm" type="number" defaultValue={dv("heightCm", item.heightCm != null ? String(item.heightCm) : "")} error={state.errors?.heightCm?.[0]} />
              <FormField label="Weight (g)" name="weightG" type="number" defaultValue={dv("weightG", item.weightG != null ? String(item.weightG) : "")} error={state.errors?.weightG?.[0]} />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormField label="Dimensions" name="dimensions" defaultValue={dv("dimensions", item.dimensions ?? "")} error={state.errors?.dimensions?.[0]} />
              <FormField label="Pattern Difficulty" name="patternDifficulty" type="select" defaultValue={dv("patternDifficulty", item.patternDifficulty ?? "")} options={[
                { value: "", label: "— Select —" },
                { value: "Beginner", label: "Beginner" },
                { value: "Intermediate", label: "Intermediate" },
                { value: "Advanced", label: "Advanced" },
              ]} error={state.errors?.patternDifficulty?.[0]} />
            </div>
          )}
          {currentType === "crochet" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormField label="Yarn Weight" name="yarnWeight" defaultValue={dv("yarnWeight", item.yarnWeight ?? "")} error={state.errors?.yarnWeight?.[0]} />
              <FormField label="Hook Size" name="hookSize" defaultValue={dv("hookSize", item.hookSize ?? "")} error={state.errors?.hookSize?.[0]} />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <FormField label="Status" name="status" type="select" defaultValue={dv("status", item.status)} options={[
              { value: "draft", label: "Draft" },
              { value: "published", label: "Published" },
              { value: "sold", label: "Sold" },
            ]} error={state.errors?.status?.[0]} />
            <div className="flex items-end pb-0.5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="featured" value="true" defaultChecked={vals.featured !== undefined ? vals.featured === "true" : item.featured} className="h-4 w-4 rounded border-gray-300 text-blue-600" />
                <span className="text-sm font-medium text-gray-900">Featured</span>
              </label>
            </div>
            <div className="flex items-end pb-0.5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="sold" value="true" defaultChecked={vals.sold !== undefined ? vals.sold === "true" : item.sold} className="h-4 w-4 rounded border-gray-300 text-blue-600" />
                <span className="text-sm font-medium text-gray-900">Sold</span>
              </label>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
          <h2 className="text-lg font-semibold text-black">Images</h2>
          <ImageUpload name="images" label="Item Images" multiple defaultValue={dv("images", imageDefaultValue)} error={state.errors?.images?.[0]} />
        </div>

        <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
          <h2 className="text-lg font-semibold text-black">Tags</h2>
          <TagInput name="tags" label="Tags" defaultValue={vals.tags ? vals.tags.split("\n").filter(Boolean) : item.tags} />
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={isPending} className="rounded-md bg-[var(--admin-accent)] px-6 py-2.5 text-sm font-medium text-white hover:bg-[var(--admin-accent-hover)] transition-colors disabled:opacity-50">
            {isPending ? "Saving..." : "Save Changes"}
          </button>
          <Link href="/admin/items" className="rounded-md border border-[var(--admin-border)] px-6 py-2.5 text-sm font-medium text-gray-900 hover:bg-gray-50 transition-colors">
            Cancel
          </Link>
        </div>
      </form>

      <ConfirmDialog open={showDelete} title="Delete Item" message={`Are you sure you want to delete "${item.title}"? This action cannot be undone.`} confirmLabel="Delete" onConfirm={handleDelete} onCancel={() => setShowDelete(false)} isPending={deleting} />
    </>
  );
}
