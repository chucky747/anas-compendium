import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page Not Found",
};

/**
 * 404 page — warm, kind, and human.
 * No harsh error language, just a gentle "this path isn't here."
 */
export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-6 py-24 text-center">
      <p className="text-6xl mb-6" aria-hidden="true">
        🌿
      </p>
      <h1 className="font-serif text-3xl text-[var(--text-primary)] mb-4">
        Nothing here, yet
      </h1>
      <p className="text-[var(--text-secondary)] leading-relaxed mb-8">
        The path you followed doesn&apos;t lead anywhere.
        Maybe it once did, or maybe it&apos;s waiting to be made.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-[var(--radius-button)] bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors text-sm font-medium"
      >
        ← Return home
      </Link>
    </div>
  );
}
