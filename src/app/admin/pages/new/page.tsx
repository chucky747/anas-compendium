"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createPage, type PageFormState } from "@/lib/actions/pages";
import { FormField } from "@/components/admin/FormField";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const initialState: PageFormState = {};

/**
 * Minimal page creation form — title, slug, status, showInNav.
 *
 * On success createPage returns `redirectTo` and the client navigates
 * to the live editor at `/[slug]?edit` where content & blocks are built
 * with sidebar controls and real-time preview.
 */
export default function NewPagePage() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(createPage, initialState);

  // Navigate to the live editor when the server action signals a redirect
  useEffect(() => {
    if (state.redirectTo) {
      router.push(state.redirectTo);
    }
  }, [state.redirectTo, router]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-black">New Page</h1>
      </div>

      <form action={formAction} className="space-y-8 max-w-3xl">
        {state.message && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md px-4 py-3">
            {state.message}
          </div>
        )}

        <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
          <h2 className="text-lg font-semibold text-black">Details</h2>
          <p className="text-sm text-gray-500">
            Give your page a title and URL slug. You&apos;ll be taken to the
            live editor right after where you can add content, blocks, and
            see a real-time preview.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField
              label="Title"
              name="title"
              required
              defaultValue={state.values?.title}
              error={state.errors?.title?.[0]}
            />
            <FormField
              label="Slug"
              name="slug"
              required
              defaultValue={state.values?.slug}
              error={state.errors?.slug?.[0]}
              placeholder="my-new-page"
            />
          </div>
          <FormField
            label="Status"
            name="status"
            type="select"
            defaultValue={state.values?.status ?? "draft"}
            options={[
              { value: "draft", label: "Draft" },
              { value: "published", label: "Published" },
            ]}
            error={state.errors?.status?.[0]}
          />
          <FormField
            label="Show in navigation"
            name="showInNav"
            type="checkbox"
            defaultValue="true"
            error={state.errors?.showInNav?.[0]}
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--admin-accent)] px-6 py-2.5 text-sm font-medium text-white hover:bg-[var(--admin-accent-hover)] transition-colors disabled:opacity-50"
          >
            {isPending ? "Creating..." : (
              <>
                Create & Open Editor
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
          <Link
            href="/admin/pages"
            className="rounded-md border border-[var(--admin-border)] px-6 py-2.5 text-sm font-medium text-gray-900 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
