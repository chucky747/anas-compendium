import type { Metadata } from "next";
import { getCrochetItems } from "@/lib/config";
import { ItemCard } from "@/components/cards/ItemCard";
import { Section } from "@/components/ui/index";

export const metadata: Metadata = {
  title: "Crochet",
  description: "Handmade crochet pieces — wearable art crafted stitch by stitch.",
};

export default function CrochetPage() {
  const items = getCrochetItems();

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <Section title="Crochet" subtitle="Fiber art you can wear, gift, or treasure">
        {items.length === 0 ? (
          <p className="text-center text-[var(--text-muted)] py-12 text-lg italic">
            Crochet pieces are being crafted... come back soon.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <ItemCard key={item.slug} item={item} />
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
