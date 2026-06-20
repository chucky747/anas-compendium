import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search",
  description: "Search across stories, dolls, and crochet pieces.",
};

/**
 * Search page — a warm, minimal search interface.
 * Full text search powered by SQLite FTS5 via Drizzle.
 */
export default function SearchPage() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div className="text-center mb-12">
        <h1 className="font-serif text-3xl text-[var(--text-primary)] mb-3">Search</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Find stories, dolls, and crochet pieces
        </p>
      </div>

      {/* Search form */}
      <form action="/search" method="GET" className="mb-12">
        <div className="relative">
          <input
            type="search"
            name="q"
            placeholder="Search for stories, dolls, crochet..."
            className="w-full px-5 py-4 rounded-[var(--radius-card)] bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent text-sm"
          />
          <button
            type="submit"
            className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-2 rounded-xl bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors text-sm"
          >
            Search
          </button>
        </div>
      </form>

      {/* Empty state */}
      <p className="text-center text-[var(--text-muted)] italic text-sm">
        Type a search query above to begin exploring.
      </p>
    </div>
  );
}
