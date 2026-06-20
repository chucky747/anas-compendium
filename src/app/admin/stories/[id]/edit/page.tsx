import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { stories } from "../../../../../../drizzle/schema";
import { eq } from "drizzle-orm";

/** Pages using better-sqlite3 cannot be statically prerendered. */
export const dynamic = "force-dynamic";
import { EditStoryForm } from "./EditStoryForm";

interface EditPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Edit story page — server component.
 * Fetches the story from DB and passes it to the client form.
 */
export default async function EditStoryPage({ params }: EditPageProps) {
  const { id } = await params;
  const storyId = parseInt(id, 10);

  const story = db.select().from(stories).where(eq(stories.id, storyId)).get();

  if (!story) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">Story not found.</p>
        <Link
          href="/admin/stories"
          className="text-blue-600 hover:underline mt-2 inline-block"
        >
          Back to stories
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link
          href="/admin/stories"
          className="p-2 rounded-md text-gray-400 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-semibold text-black">
          Edit Story
        </h1>
      </div>

      <EditStoryForm
        story={{
          id: story.id,
          title: story.title,
          slug: story.slug,
          ageRangeMin: story.ageRangeMin,
          ageRangeMax: story.ageRangeMax,
          publishedDate: story.publishedDate,
          featured: story.featured,
          tags: story.tags,
          heroImage: story.heroImage,
          thumbnail: story.thumbnail,
          summary: story.summary,
          content: story.contentMdx,
          status: story.status,
        }}
      />
    </div>
  );
}
