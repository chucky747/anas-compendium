import type { Metadata } from "next";
import { getSiteConfig } from "@/lib/config";
import { Divider, Section } from "@/components/ui/index";

export const metadata: Metadata = {
  title: "About",
  description: "About the artist — story, process, and the hands behind the work.",
};

export default function AboutPage() {
  const config = getSiteConfig();
  const { artist } = config;

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      {/* Artist name */}
      <Section>
        <h1 className="font-serif text-3xl md:text-4xl text-[var(--text-primary)] mb-4 text-center">
          About {artist.name}
        </h1>

        <div className="prose max-w-none">
          <p className="text-lg text-[var(--text-secondary)] leading-relaxed italic text-center">
            Storyteller &amp; fiber artist
          </p>
        </div>
      </Section>

      <Divider variant="decorative" />

      {/* Bio */}
      <div className="prose max-w-none">
        <p>
          Welcome to my little corner of the internet, where stories and stitches come together.
          I believe in slow making — each doll, each shawl, each tale is crafted with the same
          care I would give to a gift for someone I love.
        </p>
        <p>
          My work is centered around gentleness: dolls that feel like a hug, crochet that wraps
          you in warmth, and stories that leave little ones feeling safe and seen.
        </p>
        <p>
          Every piece is one-of-a-kind, made with natural fibers and vintage-inspired techniques.
          No two dolls are the same — each has its own personality, its own story waiting to be
          discovered.
        </p>
      </div>

      <Divider variant="decorative" decorative="❀" />

      {/* Contact */}
      <Section title="Get in touch">
        <div className="text-center max-w-md mx-auto">
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-6">
            Custom commissions, questions about pieces, or just want to say hello —
            I&apos;d love to hear from you.
          </p>
          <a
            href={`mailto:${artist.contact_email}`}
            className="inline-block px-6 py-3 rounded-[var(--radius-button)] bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors text-sm font-medium"
          >
            {artist.contact_email}
          </a>
        </div>
      </Section>
    </div>
  );
}
