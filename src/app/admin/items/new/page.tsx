"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createItem, type ItemFormState } from "@/lib/actions/items";
import { FormField } from "@/components/admin/FormField";
import { TagInput } from "@/components/admin/TagInput";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { useFormDraft } from "@/components/admin/useFormDraft";
import { DraftPrompt } from "@/components/admin/DraftPrompt";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

const STORAGE_KEY = "admin:draft:item:new";
const initialState: ItemFormState = {};

/**
 * New item form — type selector toggles doll/crochet-specific fields.
 * Preserves form state on validation failure and auto-saves drafts.
 */
export default function NewItemPage() {
  const [state, formAction, isPending] = useActionState(
    createItem,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const [itemType, setItemType] = useState<"doll" | "crochet">("doll");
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

  // Restore itemType from draft/validation values
  useEffect(() => {
    const savedType = restoredValues?.type ?? state.values?.type;
    if (savedType === "doll" || savedType === "crochet") {
      setItemType(savedType);
    }
  }, [restoredValues, state.values]);

  // Draft autosave
  const { hasDraft, loadDraft, discardDraft, registerForm, saveDraft, clearDraft } = useFormDraft({
    storageKey: STORAGE_KEY,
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
    const flag = sessionStorage.getItem(`${STORAGE_KEY}:submitted`);
    if (flag) {
      sessionStorage.removeItem(`${STORAGE_KEY}:submitted`);
      clearDraft();
    }
  }, [clearDraft]);

  const handleSubmit = () => {
    sessionStorage.setItem(`${STORAGE_KEY}:submitted`, "1");
  };

  const vals = restoredValues ?? state.values ?? {};
  const v = (key: string) => vals[key] as string | undefined;

  return (
    <div>
      <DraftPrompt open={hasDraft} onLoad={loadDraft} onDiscard={discardDraft} />

      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/items" className="p-2 rounded-md text-gray-400 hover:text-blue-600 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-semibold text-black">New Item</h1>
      </div>

      <form ref={formRef} action={formAction} onSubmit={handleSubmit} className="space-y-8 max-w-3xl">
        {state.message && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md px-4 py-3">
            {state.message}
          </div>
        )}

        {/* Type selector */}
        <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
          <h2 className="text-lg font-semibold text-black">Item Type</h2>
          <div className="flex gap-3">
            {(["doll", "crochet"] as const).map((type) => (
              <label key={type} className={`flex-1 rounded-md border-2 px-4 py-3 text-center cursor-pointer transition-colors capitalize ${
                itemType === type ? "border-[var(--admin-accent)] bg-indigo-50 text-blue-600" : "border-[var(--admin-border)] text-gray-500 hover:border-gray-400"
              }`}>
                <input type="radio" name="type" value={type} checked={itemType === type} onChange={() => setItemType(type)} className="sr-only" />
                {type}
              </label>
            ))}
          </div>
        </div>

        {/* Details */}
        <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
          <h2 className="text-lg font-semibold text-black">Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField label="Title" name="title" required defaultValue={v("title")} error={state.errors?.title?.[0]} />
            <FormField label="Slug" name="slug" required defaultValue={v("slug")} error={state.errors?.slug?.[0]} help="URL-friendly version of the title." />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField label="Category" name="category" required defaultValue={v("category")} error={state.errors?.category?.[0]} placeholder="e.g., Fairy Dolls, Shawls" />
            <FormField label="Price (USD)" name="price" type="number" defaultValue={v("price")} error={state.errors?.price?.[0]} />
          </div>
          <FormField label="Description" name="description" type="textarea" rows={4} required defaultValue={v("description")} error={state.errors?.description?.[0]} />
          <FormField label="Care Instructions" name="careInstructions" type="textarea" rows={2} defaultValue={v("careInstructions")} error={state.errors?.careInstructions?.[0]} />

          {/* Type-specific fields */}
          {itemType === "doll" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormField label="Height (cm)" name="heightCm" type="number" defaultValue={v("heightCm")} error={state.errors?.heightCm?.[0]} />
              <FormField label="Weight (g)" name="weightG" type="number" defaultValue={v("weightG")} error={state.errors?.weightG?.[0]} />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormField label="Dimensions" name="dimensions" defaultValue={v("dimensions")} placeholder='e.g., 60" x 20"' error={state.errors?.dimensions?.[0]} />
              <FormField label="Pattern Difficulty" name="patternDifficulty" type="select" defaultValue={v("patternDifficulty") ?? ""} options={[
                { value: "", label: "— Select —" },
                { value: "Beginner", label: "Beginner" },
                { value: "Intermediate", label: "Intermediate" },
                { value: "Advanced", label: "Advanced" },
              ]} error={state.errors?.patternDifficulty?.[0]} />
            </div>
          )}
          {itemType === "crochet" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormField label="Yarn Weight" name="yarnWeight" defaultValue={v("yarnWeight")} placeholder="e.g., DK, Worsted" error={state.errors?.yarnWeight?.[0]} />
              <FormField label="Hook Size" name="hookSize" defaultValue={v("hookSize")} placeholder="e.g., 4.0mm" error={state.errors?.hookSize?.[0]} />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <FormField label="Status" name="status" type="select" defaultValue={v("status") ?? "draft"} options={[
              { value: "draft", label: "Draft" },
              { value: "published", label: "Published" },
              { value: "sold", label: "Sold" },
            ]} error={state.errors?.status?.[0]} />
            <div className="flex items-end pb-0.5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="featured" value="true" defaultChecked={v("featured") === "true"} className="h-4 w-4 rounded border-gray-300 text-blue-600" />
                <span className="text-sm font-medium text-gray-900">Featured</span>
              </label>
            </div>
            <div className="flex items-end pb-0.5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="sold" value="true" defaultChecked={v("sold") === "true"} className="h-4 w-4 rounded border-gray-300 text-blue-600" />
                <span className="text-sm font-medium text-gray-900">Sold</span>
              </label>
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
          <h2 className="text-lg font-semibold text-black">Images</h2>
          <ImageUpload name="images" label="Item Images" multiple error={state.errors?.images?.[0]} />
        </div>

        {/* Tags */}
        <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
          <h2 className="text-lg font-semibold text-black">Tags</h2>
          <TagInput name="tags" label="Tags" defaultValue={v("tags") ? v("tags")!.split("\n").filter(Boolean) : undefined} />
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={isPending} className="rounded-md bg-[var(--admin-accent)] px-6 py-2.5 text-sm font-medium text-white hover:bg-[var(--admin-accent-hover)] transition-colors disabled:opacity-50">
            {isPending ? "Creating..." : "Create Item"}
          </button>
          <Link href="/admin/items" className="rounded-md border border-[var(--admin-border)] px-6 py-2.5 text-sm font-medium text-gray-900 hover:bg-gray-50 transition-colors">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
