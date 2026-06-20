---
description: "Use when writing Next.js 15 App Router code (React Server Components, file-based routing, SSR/SSG/ISR). Covers RSC boundaries, async APIs, generateStaticParams, generateMetadata, next/image, and Next.js-specific conventions."
applyTo: "src/**/*.{ts,tsx}"
---

# Next.js 15 App Router Conventions

This instruction applies to all `.ts` and `.tsx` files under `src/`. It overrides the generic TypeScript instruction for Next.js projects — the standalone `typescript.instructions.md` explicitly does NOT apply here.

## React Server Components (RSC) — Server-First by Default

In the App Router, every component is a Server Component **unless** marked `"use client"`.

- **Start server-first**: keep components as Server Components by default. Only add `"use client"` when you need interactivity (state, effects, event handlers, browser-only APIs).
- **Push client boundaries down**: a `"use client"` component can render Server Components as children via `{children}` or named slots. Use this to keep the client bundle small.
- **Never import a Server Component into a Client Component directly** — pass it as `children` or a render prop instead.
- **Server Components can be `async`**: fetch data directly in the component body. No `useEffect` + `useState` for data fetching.

```tsx
// ✅ Server Component — async, direct data access
export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const story = await getStory(slug);
    return <article>{story.title}</article>;
}
```

## Next.js 15 Async APIs

In Next.js 15, `params`, `searchParams`, `cookies()`, `headers()`, and `draftMode()` are all **async**.

- **`params` is a Promise** in `page.tsx`, `layout.tsx`, `generateMetadata`, and `generateStaticParams`:

```tsx
// params is Promise<{ slug: string }> — must await
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    // ...use slug
}
```

- **`cookies()` and `headers()` are async** — always `await` them.
- **`searchParams` is a Promise** in page components. Await it before use.

## generateStaticParams — Build-Time Route Generation

Use `generateStaticParams` for all content-driven routes. This generates static pages at build time.

```tsx
// Generate one static page per published story slug
export async function generateStaticParams() {
    const stories = await getAllPublishedStories();
    return stories.map((story) => ({ slug: story.slug }));
}
```

- Return an array of objects matching the dynamic segment names.
- For ISR (Incremental Static Regeneration), add `export const revalidate = 3600` to the page.
- Fallback behavior: if `dynamicParams` is `true` (default), unknown params render on-demand. Set `export const dynamicParams = false` to 404 unknown params.

## generateMetadata — Per-Page SEO

Every page and layout should export `generateMetadata` for SEO.

```tsx
import type { Metadata } from "next";

export async function generateMetadata(
    { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
    const { slug } = await params;
    const story = await getStory(slug);
    return {
        title: story.title,
        description: story.summary,
        openGraph: {
            images: [story.heroImage],
        },
    };
}
```

- Use the `title.template` from root layout for consistent title formatting.
- Always include `description` and `openGraph.images`.
- For static metadata (no async data), export a `metadata` object instead.

## Routing & File Conventions

- **`page.tsx`** — the UI for a route. Default export.
- **`layout.tsx`** — shared UI across sibling/child routes. Receives `{ children }`. Preserves state on navigation.
- **`loading.tsx`** — Suspense fallback shown while page/children load.
- **`error.tsx`** — error boundary ("use client"); receives `{ error, reset }`.
- **`not-found.tsx`** — custom 404 for the segment.
- **`route.ts`** — API route handlers (GET, POST, etc.). Not for pages.

### Dynamic Segments

- `[slug]` — required dynamic segment.
- `[...slug]` — catch-all segment.
- `[[...slug]]` — optional catch-all.
- Prefer `[slug]` for content detail pages, `[[...filter]]` for optional filter params.

### Route Groups

- `(groupName)/` — organizes routes without affecting URL. Use for grouping related pages (e.g., `(marketing)/` vs `(app)/`).

## next/image — Mandatory for All Images

Never use raw `<img>` tags. Always use `<Image>` from `next/image`.

```tsx
import Image from "next/image";

<Image
    src={story.heroImage}
    alt={story.title}
    width={1200}
    height={630}
    priority={isHero}        // preload above-the-fold images
    placeholder="blur"       // use blurDataURL for below-fold
    blurDataURL={story.blurDataURL}
    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
/>
```

- **Always provide `width` and `height`** — prevents layout shift.
- **`priority` for LCP images** — the largest contentful paint image on each page.
- **`placeholder="blur"` with `blurDataURL`** — generates a tiny blurred placeholder at build time.
- **`sizes` attribute** — helps the browser load the right image size. Use for responsive grids.
- **Never pass `fill` without a sized parent container.**

## Component Conventions

- **PascalCase filenames** matching the default export: `StoryCard.tsx` exports `StoryCard`.
- **One component per file.** Co-locate related sub-components in the same directory with descriptive names (`StoryCardSkeleton.tsx`, `StoryCardError.tsx`).
- **Colocate styles** — Tailwind classes inline. For complex styles, use the `cn()` utility pattern.
- **Type props explicitly** — every component must have a typed props interface:

```tsx
interface StoryCardProps {
    story: Story;
    featured?: boolean;
    className?: string;
}
export default function StoryCard({ story, featured = false, className }: StoryCardProps) {
    // ...
}
```

- **Prefer named exports over default exports** when re-exporting from index files. Default is fine for page/layout files (required by Next.js).

## Data Fetching

- **Server Components fetch directly** — no `useEffect`, no client-side fetching for initial data.
- **Use the database/config directly** — since this project uses SQLite + YAML, import `db` and `config` directly in Server Components.
- **Cache with intent** — use `unstable_cache` for expensive queries, or rely on static generation.
- **Don't fetch in Client Components** unless it's user-triggered (search, filter, pagination with user interaction).

```tsx
// ✅ Server Component — direct DB access
import { db } from "@/lib/db";
import { stories } from "@/drizzle/schema";
import { eq } from "drizzle-orm";

async function getStory(slug: string) {
    return db.query.stories.findFirst({
        where: eq(stories.slug, slug),
    });
}
```

## Forms & Mutations — Server Actions

For interactive elements (search, contact), use Server Actions.

```tsx
// In a Server Component or separate actions.ts file
"use server";

import { db } from "@/lib/db";

export async function searchContent(query: string) {
    // Validate input on the server
    if (!query || query.length < 2) return [];
    // Query the database
    return db.query.stories.findMany({
        where: /* ... */,
    });
}
```

- Server Actions can be called from Client Components via `useActionState` or directly in forms with `action={myAction}`.
- Always validate input inside the Server Action — never trust client data.

## Styling — Tailwind

- **Use utility classes directly** in JSX. No separate CSS files per component.
- **Use the `cn()` helper** for conditional classes:

```tsx
import { cn } from "@/lib/utils";

function Card({ featured, className }: { featured?: boolean; className?: string }) {
    return (
        <div className={cn(
            "rounded-2xl shadow-soft p-6",
            featured && "ring-2 ring-rose-200",
            className
        )}>
            {/* ... */}
        </div>
    );
}
```

- **Custom theme values** come from `tailwind.config.ts` — use them via Tailwind classes (e.g., `bg-cream`, `text-sage`, `shadow-warm`).
- **Responsive design**: mobile-first. Start with base styles, add `sm:`, `md:`, `lg:` breakpoints as needed.

## Build & Dev Commands

```bash
npm run dev        # Start dev server (turbopack in Next.js 15)
npm run build      # Production build (includes type checking and lint)
npm run start      # Start production server
npm run lint       # ESLint
npx tsc --noEmit   # TypeScript type checking (standalone)
```

- **Run builds before committing** — ensure static generation succeeds for all content routes.
- **`npm run build` includes Next.js lint** — fix all warnings; they become errors in CI.

## Error Handling

- Use `error.tsx` for route-level error boundaries. They MUST be Client Components (`"use client"`).
- Throw errors from Server Components — the nearest `error.tsx` catches them.
- Use `notFound()` from `next/navigation` to trigger the nearest `not-found.tsx`.
- API routes: return proper status codes with typed error bodies.

## Project-Specific: YAML-Driven Content

- **All content comes from YAML config** loaded via `src/lib/config.ts`. Never hardcode titles, descriptions, or image paths in components.
- **Database is a query layer** seeded from YAML at build time. Content authors edit YAML; the DB is derived.
- **`generateStaticParams` reads from config** — every content slug must produce a static page.

## Project-Specific: Design Constraints

- **No corporate aesthetic** — avoid blue/purple gradients, sharp corners, minimal sans-serif-only typography.
- **Warm palette**: use theme tokens like `bg-warm`, `text-umber`, `border-rose` — never `bg-blue-500`.
- **Generous whitespace**: `p-8` over `p-4`, `gap-8` over `gap-2`.
- **Rounded corners**: `rounded-2xl` or `rounded-3xl` for cards.
- **Soft shadows**: `shadow-soft` (custom), not `shadow-lg`.
- **Serif headings**: `font-serif` for titles and headings.

## What NOT to Do

- **No `"use client"` at the top of layout.tsx** — layouts should be Server Components.
- **No `useEffect` for data fetching** — use Server Components or Server Actions.
- **No `<img>` tags** — always `next/image`.
- **No `any` types** — use `unknown` and narrow, or define proper types.
- **No hardcoded content** — everything from YAML config.
- **No `console.log` in production code** — use structured logging or remove.
- **No skipping `generateMetadata`** — every page needs it.
