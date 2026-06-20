import { getAllPages, getPageBySlug, getPageBySlugForAdmin } from "@/lib/config";
import { parseBlocks } from "@/lib/blocks";
import { BlockRenderer } from "@/components/blocks";
import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { LivePageEditor } from "@/components/admin/LivePageEditor";

interface PageRouteParams {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ edit?: string }>;
}

/**
 * Generate static params for all published custom pages.
 */
export async function generateStaticParams() {
  const pages = getAllPages();
  return pages.filter((p) => p.status === "published").map((p) => ({ slug: p.slug }));
}

/**
 * Generate metadata for the custom page.
 */
export async function generateMetadata({ params }: PageRouteParams): Promise<Metadata> {
  const { slug } = await params;
  const page = getPageBySlug(slug);
  if (!page) return { title: "Not Found" };
  return {
    title: page.title,
    description: page.title,
  };
}

/**
 * Dynamic route for custom pages created via the admin CMS.
 *
 * Normal view: only published pages are visible (drafts → 404).
 * Live editor: if `?edit` is present and user is an authenticated admin,
 * loads the page in any status and renders the WordPress-style live editor
 * with sidebar controls + real-time preview.
 */
export default async function PageRoute({ params, searchParams }: PageRouteParams) {
  const { slug } = await params;
  const { edit } = await searchParams;

  // --- Live editor mode (admin only) ---
  if (edit !== undefined) {
    const session = await getSession();
    if (!session) redirect("/admin");

    const adminPage = getPageBySlugForAdmin(slug);
    if (!adminPage) notFound();

    const blocks = parseBlocks(adminPage.blocks);
    return (
      <LivePageEditor
        initialPage={{
          id: adminPage.id,
          title: adminPage.title,
          slug: adminPage.slug,
          content: adminPage.content,
          status: adminPage.status,
          showInNav: adminPage.showInNav,
          blocks,
        }}
      />
    );
  }

  // --- Normal public view ---
  const page = getPageBySlug(slug);
  if (!page) notFound();

  const blocks = parseBlocks(page.blocks);
  const hasBlocks = blocks.length > 0;

  return (
    <div className="max-w-screen-lg mx-auto px-4 py-12 sm:py-16 lg:py-20">
      {/* Page title */}
      <h1 className="text-3xl sm:text-4xl font-bold font-[var(--font-heading)] text-[var(--text-primary)] mb-8">
        {page.title}
      </h1>

      {/* Block-based content (page builder) */}
      {hasBlocks && <BlockRenderer blocks={blocks} />}

      {/* Legacy HTML content — rendered after blocks if present */}
      {page.content && (
        <div className={hasBlocks ? "mt-8 pt-8 border-t border-[var(--border-color)]" : ""}>
          <div
            className="prose prose-lg max-w-none prose-headings:font-[var(--font-heading)] prose-headings:text-[var(--text-primary)] prose-p:text-[var(--text-secondary)] prose-a:text-[var(--accent)] prose-img:rounded-[var(--radius-card)]"
            dangerouslySetInnerHTML={{ __html: page.content }}
          />
        </div>
      )}

      {/* Empty state */}
      {!hasBlocks && !page.content && (
        <p className="text-[var(--text-secondary)] italic">This page has no content yet.</p>
      )}
    </div>
  );
}
