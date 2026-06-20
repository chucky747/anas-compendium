import { getSiteConfig } from "@/lib/config";
import { SettingsForm } from "./SettingsForm";

/**
 * Server component — loads current site config and passes flat values to the form.
 */
export default function SettingsPage() {
  const config = getSiteConfig();

  const initialValues = {
    site_name: config.site.name,
    site_tagline: config.site.tagline,
    site_description: config.site.description,
    artist_name: config.artist.name,
    artist_bio: config.artist.bio,
    artist_photo: config.artist.photo,
    artist_contactEmail: config.artist.contact_email,
    artist_instagram: config.artist.social.instagram ?? "",
    artist_etsy: config.artist.social.etsy ?? "",
    artist_website: config.artist.social.website ?? "",
    footer_tagline: config.footer?.tagline ?? "",
    footer_copyrightText: config.footer?.copyrightText ?? "",
    navItems: JSON.stringify(config.navigation.main),
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-black">Site Settings</h1>
      </div>
      <SettingsForm initialValues={initialValues} />
    </div>
  );
}
