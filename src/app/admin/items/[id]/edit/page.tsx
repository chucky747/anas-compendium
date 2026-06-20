import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { items } from "../../../../../../drizzle/schema";
import { eq } from "drizzle-orm";

/** Pages using better-sqlite3 cannot be statically prerendered. */
export const dynamic = "force-dynamic";
import { EditItemForm } from "./EditItemForm";

interface EditPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Edit item page — server component fetches item from DB.
 */
export default async function EditItemPage({ params }: EditPageProps) {
  const { id } = await params;
  const itemId = parseInt(id, 10);

  const item = db.select().from(items).where(eq(items.id, itemId)).get();

  if (!item) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">Item not found.</p>
        <Link href="/admin/items" className="text-blue-600 hover:underline mt-2 inline-block">
          Back to items
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/items" className="p-2 rounded-md text-gray-400 hover:text-blue-600 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-semibold text-black">Edit Item</h1>
      </div>
      <EditItemForm
        item={{
          id: item.id,
          slug: item.slug,
          title: item.title,
          type: item.type as "doll" | "crochet",
          category: item.category,
          materials: item.materials,
          techniques: item.techniques,
          price: item.price,
          sold: item.sold,
          featured: item.featured,
          tags: item.tags,
          images: item.images,
          description: item.description,
          careInstructions: item.careInstructions,
          status: item.status,
          heightCm: item.heightCm,
          weightG: item.weightG,
          dimensions: item.dimensions,
          patternDifficulty: item.patternDifficulty,
          yarnWeight: item.yarnWeight,
          hookSize: item.hookSize,
        }}
      />
    </div>
  );
}
