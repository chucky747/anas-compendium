"use client";

import { useEffect, useRef } from "react";
import { useActionState } from "react";
import { saveSiteConfig, type SettingsFormState } from "@/lib/actions/settings";
import { FormField } from "@/components/admin/FormField";
import { NavItemsEditor } from "@/components/admin/NavItemsEditor";

interface SettingsFormProps {
  initialValues: Record<string, string>;
}

const initialState: SettingsFormState = {};

export function SettingsForm({ initialValues }: SettingsFormProps) {
  const [state, formAction, isPending] = useActionState(saveSiteConfig, initialState);
  const prevMessage = useRef<string | undefined>(undefined);

  // On successful save, reload the page to get fresh server data
  useEffect(() => {
    if (state.message !== prevMessage.current && state.message?.includes("success")) {
      prevMessage.current = state.message;
      window.location.reload();
    }
  }, [state.message]); // eslint-disable-line react-hooks/exhaustive-deps

  const navItemsKey = initialValues.navItems ?? "[]";

  return (
    <form action={formAction} className="space-y-8 max-w-3xl">
      {state.message && (
        <div
          className={`text-sm rounded-md px-4 py-3 ${
            state.message.includes("success")
              ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
              : "bg-red-50 border border-red-200 text-red-700"
          }`}
        >
          {state.message}
        </div>
      )}

      <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
        <h2 className="text-lg font-semibold text-black">General</h2>
        <FormField
          label="Site Name"
          name="site_name"
          defaultValue={initialValues.site_name}
          error={state.errors?.site_name?.[0]}
        />
        <FormField
          label="Tagline"
          name="site_tagline"
          defaultValue={initialValues.site_tagline}
          error={state.errors?.site_tagline?.[0]}
        />
        <FormField
          label="Description"
          name="site_description"
          type="textarea"
          rows={3}
          defaultValue={initialValues.site_description}
          error={state.errors?.site_description?.[0]}
        />
      </div>

      <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
        <h2 className="text-lg font-semibold text-black">Artist Profile</h2>
        <FormField
          label="Name"
          name="artist_name"
          defaultValue={initialValues.artist_name}
          error={state.errors?.artist_name?.[0]}
        />
        <FormField
          label="Bio"
          name="artist_bio"
          type="textarea"
          rows={4}
          defaultValue={initialValues.artist_bio}
          error={state.errors?.artist_bio?.[0]}
        />
        <FormField
          label="Photo URL"
          name="artist_photo"
          defaultValue={initialValues.artist_photo}
          error={state.errors?.artist_photo?.[0]}
        />
        <FormField
          label="Contact Email"
          name="artist_contactEmail"
          type="email"
          defaultValue={initialValues.artist_contactEmail}
          error={state.errors?.artist_contactEmail?.[0]}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField
            label="Instagram"
            name="artist_instagram"
            defaultValue={initialValues.artist_instagram}
            error={state.errors?.artist_instagram?.[0]}
          />
          <FormField
            label="Etsy"
            name="artist_etsy"
            defaultValue={initialValues.artist_etsy}
            error={state.errors?.artist_etsy?.[0]}
          />
        </div>
        <FormField
          label="Website"
          name="artist_website"
          defaultValue={initialValues.artist_website}
          error={state.errors?.artist_website?.[0]}
        />
      </div>

      <div className="bg-white rounded-lg border border-[var(--admin-border)] shadow-sm p-6 space-y-5">
        <h2 className="text-lg font-semibold text-black">Footer</h2>
        <FormField
          label="Tagline"
          name="footer_tagline"
          defaultValue={initialValues.footer_tagline}
          error={state.errors?.footer_tagline?.[0]}
          placeholder="Storyteller &amp; fiber artist"
        />
        <FormField
          label="Copyright Text"
          name="footer_copyrightText"
          defaultValue={initialValues.footer_copyrightText}
          error={state.errors?.footer_copyrightText?.[0]}
          placeholder="Made with love, stitch by stitch."
        />
      </div>

      <NavItemsEditor key={navItemsKey} initialItems={initialValues.navItems || "[]"} />

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-[var(--admin-accent)] px-6 py-2.5 text-sm font-medium text-white hover:bg-[var(--admin-accent-hover)] transition-colors disabled:opacity-50"
        >
          {isPending ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </form>
  );
}
