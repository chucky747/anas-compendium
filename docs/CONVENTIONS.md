# Conventions

## Naming

### Files
- **kebab-case** for all files and directories: `story-card.tsx`, `image-gallery.tsx`, `src/components/layout/`
- **Test files**: co-located with source as `{filename}.test.ts` (when tests are added)
- **Config files**: `site.yaml`, `{slug}.yaml` — lowercase, hyphenated slugs

### Variables & Functions
- **camelCase**: `getStoryBySlug()`, `featuredItems`, `handleSearch()`
- **Boolean variables read as a question**: `isLoading`, `hasError`, `isFeatured`, `isSold`
- **Event handlers**: `handle` prefix — `handleClick()`, `handleSubmit()`

### Types & Interfaces
- **PascalCase**: `Story`, `DollItem`, `CrochetItem`, `SiteConfig`
- **Props interfaces**: `{ComponentName}Props` — `StoryCardProps`, `ImageGalleryProps`
- **Discriminated unions**: use a `type` literal field — `{ type: "story" | "doll" | "crochet" }`

### React Components
- **PascalCase filename matching default export**: `StoryCard.tsx` exports `function StoryCard()`
- **Page files**: `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx` — lowercase as required by Next.js
- **Route files**: `route.ts` for API routes

### Database
- **Tables**: plural, snake_case — `stories`, `items`, `site_config`
- **Columns**: snake_case — `created_at`, `hero_image`, `age_range_min`
- **Drizzle schema**: camelCase TypeScript variables mapping to snake_case columns

## File Organization

### Component Structure
- **One component per file** — exception: small, tightly-coupled sub-components can co-locate
- **Barrel exports** (`index.ts`) for directories with 3+ exports (e.g., `src/components/cards/index.ts` re-exports StoryCard, ItemCard, FeaturedCard)
- **Types co-located** with the code that uses them — `src/lib/content.ts` is the single source of truth for content types, but component-specific types live with the component

### Feature Grouping
- Components grouped by purpose, not by type:
  - `components/layout/` — structural shell (Nav, Header, Footer)
  - `components/cards/` — content cards (StoryCard, ItemCard, FeaturedCard)
  - `components/gallery/` — image display (ImageGallery, Lightbox)
  - `components/ui/` — design primitives (Tag, Badge, Divider, Section)
- Pages grouped by route under `src/app/`

### Import Order
1. Next.js / React imports
2. Third-party libraries
3. Project modules (`@/lib/*`, `@/components/*`)
4. Relative imports (`./`, `../`)

## Error Handling

- Use the typed `AppError` class from `.github/instructions/typescript.instructions.md` for expected errors
- **Never swallow errors silently** — every `catch` block must handle or re-throw
- **Use `instanceof` checks**, never string-matching on `error.message`
- **Server Components** throw errors — they are caught by the nearest `error.tsx` boundary
- **API routes** return `{ error: string, code: string }` with appropriate HTTP status codes
- **User-facing errors** are friendly and never expose internals (no stack traces, no SQL, no file paths)
- **`notFound()`** from `next/navigation` for missing content — triggers `not-found.tsx`
- **Config validation** fails fast at startup — missing/bad YAML throws immediately, not deep in a request handler

## Logging

- **No `console.log` in production code** — remove during development or gate behind `process.env.NODE_ENV === "development"`
- **Server-side**: structured logging with timestamp, level, and context
- **Client-side**: minimal logging — errors only, via error boundaries
- **Log levels**: DEBUG (dev only), INFO (build/seed events), WARN (recoverable issues), ERROR (needs attention)
- **No PII or secrets in logs** — no email addresses, no file paths exposing user data

## Git Practices

- **Branch naming**: `type/description` — `feat/story-detail`, `fix/nav-mobile`, `chore/update-deps`
- **Commit messages**: Conventional Commits — `feat(cards): add StoryCard component`, `fix(gallery): keyboard navigation in lightbox`, `docs(readme): update setup instructions`
- **Atomic commits**: one logical change per commit
- **Squash merge to main**
- **Commit `package-lock.json`** — it's generated, but necessary for reproducible installs
- **Never commit**: `.env` files, `node_modules/`, build output (`.next/`), SQLite database files

## Code Style

- **Prefer early returns** over nested if-else
- **Max function length**: ~40 lines — split longer functions
- **Prefer named exports** over default exports (except page/layout files where Next.js requires default)
- **`async/await`** over raw promises — never mix `.then()` chains with `await`
- **Use `const`** by default, `let` only when reassignment is needed, never `var`
- **Template literals** for string interpolation, not concatenation
- **Optional chaining** (`?.`) and nullish coalescing (`??`) for safe property access
- **Destructure props** in function parameters with defaults:

```tsx
function StoryCard({ story, featured = false, className }: StoryCardProps) {
    // ...
}
```

- **Use the `cn()` utility** from `@/lib/utils` for conditional Tailwind classes — never string concatenation
- **Type all function parameters and return types** — no implicit `any`
- **Tailwind**: use semantic theme tokens (`bg-cream`, `text-umber`) over raw values; never use `style={{}}` inline styles

## Accessibility

- **Semantic HTML**: `<article>`, `<nav>`, `<main>`, `<header>`, `<footer>`, `<section>` — no `<div>` soup
- **Heading hierarchy**: h1 → h2 → h3 without skipping levels
- **Alt text on all images**: sourced from YAML config `alt` field, never empty or generic
- **Keyboard navigation**: all interactive elements are focusable and operable via keyboard
- **Focus styles**: visible, warm-toned focus rings matching the aesthetic — `focus-visible:ring-2 focus-visible:ring-rose-400`
- **ARIA labels**: on icon-only buttons, navigation landmarks, and interactive widgets
- **Color contrast**: all text meets WCAG AA minimum (4.5:1 for body, 3:1 for large text)
