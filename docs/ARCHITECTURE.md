# Architecture

## Overview

Ana's Compendium is a Next.js 15 (App Router) site with a full WordPress-style admin CMS at `/admin`. Content (stories, dolls, crochet items, custom pages, site settings) is stored in a SQLite database (primary source of truth) and queried via Drizzle ORM. A JWT-auth admin panel with httpOnly cookies powers content editing. YAML files in `config/` are seed-only. The public site is warm and artisanal — serif typography, earthy colors, generous whitespace. The admin panel is clean and functional — indigo accents, white cards, dark sidebar.

## Directory Map

```
anas-compendium/
├── config/                    — YAML content files (seed only, not runtime source of truth)
│   ├── site.yaml              —   Site-wide settings, navigation, homepage layout, SEO
│   ├── stories/               —   One YAML file per children's story
│   └── items/                 —   One YAML file per doll or crochet item
├── content/                   — MDX files for long-form story content
│   └── stories/
├── data/                      — SQLite database file (compendium.db)
├── public/
│   └── images/                — All images organized by type (stories/, dolls/, crochet/, site/)
│   └── uploads/               — Admin-uploaded images (UUID-named)
├── src/
│   ├── app/                   — Next.js App Router pages & API routes
│   │   ├── layout.tsx         —   Root layout (fonts, metadata, providers)
│   │   ├── page.tsx           —   Homepage (config-driven sections)
│   │   ├── not-found.tsx      —   Custom 404 page
│   │   ├── [slug]/            —   Dynamic route for CMS-created custom pages
│   │   ├── stories/           —   Stories listing + [slug] detail
│   │   ├── dolls/             —   Dolls listing + [slug] detail
│   │   ├── crochet/           —   Crochet listing + [slug] detail
│   │   ├── about/             —   Artist bio & contact
│   │   ├── search/            —   Full-text search across content types
│   │   ├── tags/[tag]/        —   Tag-filtered listing
│   │   ├── sitemap.xml/       —   Dynamic sitemap route
│   │   ├── admin/             —   WordPress-style admin CMS (JWT-protected)
│   │   │   ├── layout.tsx     —     Admin layout (sidebar + header)
│   │   │   ├── page.tsx       —     Dashboard (stats + quick actions)
│   │   │   ├── login/         —     Login form
│   │   │   ├── stories/       —     Stories CRUD (list, new, edit)
│   │   │   ├── items/         —     Items CRUD (dolls + crochet)
│   │   │   ├── pages/         —     Custom pages CRUD
│   │   │   └── settings/      —     Site settings (general + artist)
│   │   │   └── api/           —     Admin API routes (JWT-protected)
│   │   │       ├── upload/    —       Image upload endpoint (POST FormData)
│   │   │       └── search/   —       Content search endpoint (GET)
│   │   └── api/
│   │       └── upload/        —     Image upload endpoint
│   ├── components/            — Reusable UI components
│   │   ├── layout/            —   Header, Footer, Navigation
│   │   ├── cards/             —   StoryCard, ItemCard, FeaturedCard
│   │   ├── gallery/           —   ImageGallery, Lightbox
│   │   ├── ui/                —   Tag, Badge, Divider, Section
│   │   └── admin/             —   Admin UI components
│   │       ├── Sidebar.tsx    —     Fixed dark sidebar with nav groups
│   │       ├── AdminHeader.tsx —    Top bar with username + logout
│   │       ├── StatCard.tsx   —     Dashboard stat card
│   │       ├── DataTable.tsx  —     Generic sortable data table
│   │       ├── FormField.tsx  —     Generic form field (text/select/textarea/number)
│   │       ├── TagInput.tsx   —     Tag input with chips
│   │       ├── RichTextEditor.tsx — TipTap WYSIWYG editor
│   │       ├── ImageUpload.tsx —    Drag-and-drop image uploader
│   │       ├── ConfirmDialog.tsx —  Modal confirmation dialog
│   │       ├── DeleteButton.tsx —   Client-side delete with confirm + server action
│   │       ├── DraftPrompt.tsx —    Draft recovery modal (localStorage)
│   │       ├── NavItemsEditor.tsx — Reorderable navigation items editor
│   │       ├── LoginForm.tsx —      Login form component
│   │       ├── SetupForm.tsx —      First-time setup form
│   │       ├── useFormDraft.ts —    localStorage draft autosave hook
│   │       ├── PageBuilder.tsx —    Drag-and-drop block builder (dnd-kit)
│   │       ├── SortableBlock.tsx —  Single draggable block (expand/collapse config)
│   │       ├── LivePageEditor.tsx — Three-zone live page editor (top bar + sidebar + preview)
│   │       └── BlockConfig/ —       Per-block-type configuration forms
│   │           ├── HeroBlockConfig.tsx
│   │           ├── GalleryBlockConfig.tsx
│   │           ├── TextBlockConfig.tsx
│   │           ├── SpecsBlockConfig.tsx
│   │           ├── TagsBlockConfig.tsx
│   │           ├── CTAButtonBlockConfig.tsx
│   │           ├── CardsBlockConfig.tsx
│   │           └── EmbedBlockConfig.tsx
│   ├── components/blocks/     —   Block renderers (public + preview)
│   │   ├── BlockRenderer.tsx  —     Server component: renders blocks on public pages
│   │   └── BlockRendererClient.tsx — Client component: live preview in page editor
│   ├── lib/                   — Core utilities (no React dependency)
│   │   ├── config.ts          —   SQLite content loader (memoized, invalidatable)
│   │   ├── content.ts         —   TypeScript type definitions for all content shapes
│   │   ├── blocks.ts          —   Block type system (BLOCK_TYPES, PageBlock, BlockData union, factories)
│   │   ├── db.ts              —   Drizzle ORM + better-sqlite3 connection
│   │   ├── validations.ts     —   Zod schemas for all CRUD forms
│   │   ├── utils.ts           —   Shared helpers (cn(), slug formatting, date formatting)
│   │   ├── auth/              —   Authentication utilities
│   │   │   ├── env.ts         —     Env var reader (ADMIN_USERNAME, ADMIN_PASSWORD, JWT_SECRET)
│   │   │   ├── password.ts    —     bcrypt hash + verify
│   │   │   └── session.ts     —     JWT create/get/clear for httpOnly cookies
│   │   └── actions/           —   Server Actions for admin CRUD
│   │       ├── auth.ts        —     loginAction, logoutAction, setupAction
│   │       ├── stories.ts     —     createStory, updateStory, deleteStory
│   │       ├── items.ts       —     createItem, updateItem, deleteItem
│   │       ├── pages.ts       —     createPage, updatePage, deletePage, savePageLive
│   │       └── settings.ts    —     saveSiteConfig
│   └── styles/
│       └── globals.css        — Tailwind directives + CSS custom properties (warm + admin palettes)
├── drizzle/                   — Drizzle ORM schema & migrations
│   ├── schema.ts              —   Table definitions (stories, items, siteConfig, pages, users)
│   └── migrations/            —   Auto-generated SQL migrations
├── scripts/
│   └── seed.ts                — YAML → SQLite seed script (idempotent, seeds admin user)
├── docs/                      — Documentation
├── next.config.ts             — Next.js 15 configuration (serverExternalPackages)
├── tsconfig.json              — Strict TypeScript configuration
└── package.json
```

## Key Components

### Config Loader (`src/lib/config.ts`)
Centralized module that reads all YAML files from `config/` at startup/request time. Parses with `js-yaml`, validates against TypeScript types, and memoizes results. Exports typed accessor functions: `getSiteConfig()`, `getAllStories()`, `getAllItems()`, `getItemBySlug(type, slug)`, `getStoryBySlug(slug)`. All other modules import from here — no scattered `process.env` or hardcoded content.

### Database Layer (`src/lib/db.ts` + `drizzle/schema.ts`)
SQLite via `better-sqlite3` with Drizzle ORM for type-safe queries. The schema mirrors the YAML content types (stories, items, siteConfig). The database enables runtime search, tag filtering, and relationship queries that would be cumbersome with YAML alone. The DB is populated by `scripts/seed.ts` which reads YAML and upserts into SQLite — YAML remains the authoring format; the DB is a derived query layer.

### Content Types (`src/lib/content.ts`)
Full TypeScript type definitions for all content shapes: `SiteConfig`, `Story`, `DollItem`, `CrochetItem`, `Item` (discriminated union on `type`), plus supporting types (`Navigation`, `HomepageSection`, `SEOConfig`, etc.). These types are the contract between YAML configs, the database schema, the config loader, and all UI components.

### App Router Pages
Each page is a Server Component (RSC) by default. Pages fetch data directly from the config loader or database, pass it to presentational components, and export `generateMetadata` for SEO. Content detail pages export `generateStaticParams` for build-time static generation. The homepage uses ISR (`revalidate: 3600`).

### UI Components (`src/components/`)
Three-layer component architecture:
- **Layout** — structural shell (Navigation, Header, Footer). Navigation reads config for link structure.
- **Cards** — content presentation (StoryCard, ItemCard, FeaturedCard). Each card is a presentational component receiving typed props.
- **Gallery** — image display (ImageGallery, Lightbox). Client Components (`"use client"`) for interactivity.
- **UI** — design-system primitives (Tag, Badge, Divider, Section). Pure presentational, no data fetching.

## Data Flow

```mermaid
graph TD
    YAML[config/*.yaml — Content authoring] --> CONFIG[src/lib/config.ts — Parse & validate]
    CONFIG --> TYPES[src/lib/content.ts — Type definitions]
    CONFIG --> SEED[scripts/seed.ts — Build-time seeding]
    SEED --> DB[SQLite via Drizzle — Query layer]
    CONFIG --> PAGES[App Router Pages — Server Components]
    DB --> PAGES
    PAGES --> STATIC[Static HTML — Build output]
    PAGES --> CARDS[Card Components — Presentational]
    STATIC --> CLIENT[Browser — Hydrated React]
```

1. **Authoring**: Content is authored in YAML files under `config/`.
2. **Build time**: `scripts/seed.ts` reads YAML and upserts into SQLite. `generateStaticParams` reads slugs from config and produces static pages.
3. **Request time (dev/ISR)**: Server Components read directly from config loader or database. Cards receive typed props and render HTML.
4. **Client**: Minimal JavaScript — only interactive components (navigation toggle, lightbox, search) are hydrated. All initial content is server-rendered HTML.

## Communication Patterns

- **Server Components → Config/Database**: Direct function calls. No API layer between Server Components and data — they run on the server and can import `db` and `config` directly.
- **Client Components → Server**: Client Components that need interactive data (search, filtering) call Server Actions or dedicated API routes. Search uses a debounced Server Action that queries SQLite.
- **Component composition**: Layout components receive children. Page components compose Card components. No prop drilling beyond one level — pages are the orchestration layer.
- **No message queues, no event bus, no pub-sub.** This is a static portfolio site, not a distributed system.

## External Dependencies

None at runtime. The site is fully self-contained:
- **No external APIs** — all data is local (YAML + SQLite).
- **No third-party auth** — no user accounts.
- **No payment processor** — items display price/availability but there is no checkout.
- **Fonts are self-hosted** via `next/font` — no Google Fonts CDN calls.
- **Images are local** in `public/images/`.
- **Deployment** targets either Vercel (zero-config) or Docker on a VPS. No external services required.

## Deployment

- **Vercel** (recommended): `next build` + `next start`. Zero-config, supports ISR, edge caching. Connect GitHub repo for automatic deploys on push to main.
- **Docker**: Multi-stage Dockerfile — builder stage runs `next build`, runtime stage serves via `next start`. Non-root user, minimal Alpine base.
- **CI/CD**: `.github/workflows/ci.yml` runs lint → type-check → test → build on push/PR. Must pass before merge.
- **Environment variables**: Minimal — `DATABASE_URL` (optional, defaults to local SQLite path). All other config is in `config/site.yaml`.
