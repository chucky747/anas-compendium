import type { Metadata } from "next";
import { getDolls } from "@/lib/config";
import { ItemCard } from "@/components/cards/ItemCard";
import { Section } from "@/components/ui/index";

export const metadata: Metadata = {
  title: "Dolls",
  description: "Handcrafted art dolls — each one a unique companion stitched with care.",
};

export default function DollsPage() {
  const dolls = getDolls();

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <Section title="Dolls" subtitle="One-of-a-kind companions, hand-stitched with love">
        {dolls.length === 0 ? (
          <p className="text-center text-[var(--text-muted)] py-12 text-lg italic">
            New dolls are in the works — check back soon.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {dolls.map((item) => (
              <ItemCard key={item.slug} item={item} />
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
