# Ana's Compendium — Complete Build Specification

## 1. Project Overview

Build **Ana's Compendium** — a personal artist portfolio web app showcasing a compendium of:

- **Children's stories** (text-based, possibly with illustrations)
- **Handmade dolls for children**
- **Dolls for adults** (collector/art pieces)
- **Crocheted items** (wearables, accessories, decorative pieces)

The site is a warm, inviting digital portfolio for an independent artist — NOT a corporate, generic, or SaaS-looking website. Every design choice must reinforce the handmade, artisanal, personal nature of the work.

---

## 2. Tech Stack (Non-Negotiable)

| Layer | Choice | Notes |
|-------|--------|-------|
| Framework | **Next.js 15** (App Router) | React Server Components, file-based routing, SSR/SSG |
| Language | **TypeScript** (strict mode) | All code typed; no `any` without justification |
| Database | **SQLite** (via `better-sqlite3` or `libsql`/Turso) | Single-file DB, no external DB server needed |
| ORM | **Drizzle ORM** | Type-safe, lightweight, great SQLite support |
| Config | **YAML files** (via `js-yaml`) | All site content & settings driven by YAML config |
| Styling | **Tailwind CSS** | Utility-first, highly customizable for unique aesthetic |
| Animation | **Framer Motion** or **GSAP** | Subtle, tasteful animations — nothing corporate |
| Fonts | **Self-hosted Google Fonts** (serif + script pairing) | E.g., Cormorant Garamond + Playfair Display + a handwritten/script font |
| Images | **next/image** with sharp | Optimized, lazy-loaded, responsive |
| Content | **MDX** for stories | Rich text with inline components for illustrations |
| Deployment | **Vercel** or **Docker on a VPS** | Config-driven, easy content updates without redeploy |

---

## 3. Design Philosophy & Aesthetic (CRITICAL)

This is the most important section. The site must feel like an **independent artist's studio** translated to the web.

### Visual Language
- **Color palette:** Warm, earthy tones — creams, soft browns, muted pastels, sage greens, dusty roses. No neon, no harsh corporate blues, no "startup gradient" purples.
- **Typography:** Serif headings (elegant, literary feel), sans-serif body (readable), optional script/handwritten accents for pull quotes or artist notes. At least 2-3 font families used intentionally.
- **Whitespace:** Generous. Breathing room. Not crammed like a product landing page.
- **Borders & dividers:** Organic, possibly decorative — thin line borders with rounded corners, subtle decorative elements, NOT sharp 1px #ddd corporate lines.
- **Cards & containers:** Soft shadows, rounded corners (8-16px), maybe paper-like textures or subtle background patterns.
- **Dark mode:** Optional but should also feel warm (dark browns/warm grays, not cold grays).
- **Overall feel:** Like browsing a beautifully curated artist's sketchbook, a cozy craft fair booth, or a lovingly typeset zine.

### What to AVOID
- Generic SaaS layouts (hero with CTA button, three-column features, pricing tables)
- Blue/purple gradient "tech" aesthetic
- Aggressive popups, cookie banners, newsletter signup overlays
- Stock-photo corporate imagery
- Minimalist sans-serif-only typography
- Cards with sharp corners and harsh borders

---

## 4. Content Types & Data Model

### 4.1 Stories (children's stories)
```yaml
# config/stories/example-story.yaml
title: "The Little Bear's Journey"
slug: "little-bears-journey"
type: story
age_range: [3, 7]           # target age
published_date: 2024-03-15
featured: true              # show on homepage
tags: [animals, adventure, friendship]
hero_image: /images/stories/little-bear-hero.jpg
thumbnail: /images/stories/little-bear-thumb.jpg
summary: |
  A gentle tale about a small bear who discovers
  the joy of helping friends in the forest.
content_mdx: stories/little-bears-journey.mdx  # MDX file with the full story
status: published | draft
```

### 4.2 Dolls (children's & adult)
```yaml
# config/items/example-doll.yaml
title: "Flora the Meadow Fairy"
slug: "flora-meadow-fairy"
type: doll
category: children  # or "adult"
materials: [cotton, wool felt, embroidery thread]
height_cm: 35
techniques: [hand-stitched, needle-felted face, embroidered details]
price: 120              # optional, can omit if not for sale
sold: false
featured: true
images:
  - src: /images/dolls/flora-1.jpg
    alt: "Front view of Flora fairy doll with flower crown"
  - src: /images/dolls/flora-2.jpg
    alt: "Detail of embroidered face and felt wings"
description: |
  Flora is a one-of-a-kind meadow fairy doll, hand-stitched
  from soft cotton with needle-felted facial features...
care_instructions: "Spot clean only. Keep away from direct sunlight."
status: published | draft | sold
```

### 4.3 Crocheted Items
```yaml
# config/items/example-crochet.yaml
title: "Sage Green Lace Shawl"
slug: "sage-green-lace-shawl"
type: crochet
category: wearable
materials: [merino wool, 4-ply]
techniques: [filet crochet, shell stitch border]
dimensions: "180cm x 60cm"
price: 85
sold: true
featured: false
images:
  - src: /images/crochet/sage-shawl-1.jpg
    alt: "Sage green shawl draped over a chair"
description: |
  A delicate lace shawl crocheted in soft merino wool...
care_instructions: "Hand wash cold, lay flat to dry."
status: published
```

### 4.4 Site Configuration
```yaml
# config/site.yaml
site:
  name: "Ana's Compendium"
  tagline: "Handmade tales & treasures"
  description: "A collection of children's stories, handmade dolls, and crocheted creations by Ana."
  
artist:
  name: "Ana [Last Name]"
  bio: |
    Ana is a storyteller and fiber artist based in...
  photo: /images/ana-portrait.jpg
  contact_email: "ana@example.com"
  social:
    instagram: "@anas_compendium"
    # etsy, ravelry, etc.

navigation:
  main:
    - label: "Stories"
      href: /stories
    - label: "Dolls"
      href: /dolls
    - label: "Crochet"
      href: /crochet
    - label: "About"
      href: /about
  
homepage:
  hero_type: carousel  # or "featured_grid" or "single_image"
  sections:
    - type: featured_items
      title: "Featured Works"
      count: 6
    - type: recent_stories
      title: "Latest Stories"
      count: 3
    - type: artist_note
      text: "Welcome to my little corner..."
      
seo:
  default_title: "Ana's Compendium"
  title_template: "%s — Ana's Compendium"
  default_description: "..."
  og_image: /images/og-default.jpg
```

---

## 5. Pages & Routes

| Route | Description |
|-------|-------------|
| `/` | Homepage — warm hero, featured works grid, latest stories, artist welcome note. Layout driven by `config/site.yaml` homepage section. |
| `/stories` | Grid/listing of all published stories with thumbnail cards |
| `/stories/[slug]` | Individual story page — MDX content rendered beautifully with typography-first layout |
| `/dolls` | Grid of dolls, filterable by category (children/adult) |
| `/dolls/[slug]` | Individual doll detail — image gallery, description, materials, techniques |
| `/crochet` | Grid of crocheted items, filterable by category |
| `/crochet/[slug]` | Individual item detail — image gallery, description, materials, care instructions |
| `/about` | Artist bio, photo, contact info, links to social |
| `/search` | Simple search across all content types (optional but nice) |
| `/tags/[tag]` | Filtered listing of all items matching a tag |

### Non-Route Features
- **Footer:** Simple, elegant — artist name, navigation links, social icons, copyright
- **Navigation:** Sticky top nav or elegant sidebar. Collapses to hamburger on mobile. Must feel handcrafted.
- **404 page:** Charming, illustrated, warm — not a cold "page not found"
- **Sitemap.xml** & **RSS feed** (auto-generated at build time)

---

## 6. How Configuration Drives Everything

The YAML config files in `config/` are the **single source of truth**. The app reads them at build time (or dev server startup) and generates:

- All routes/pages (slugs come from config)
- Navigation structure
- Homepage layout and sections
- Featured item selection
- SEO metadata
- Sitemap

**No hardcoded content in components.** Every piece of text, every image path, every category label comes from config.

### Build-time pipeline:
```
config/*.yaml → loadConfig() → generateStaticParams() → pages
```

Use Next.js `generateStaticParams` for all content routes. This makes the site fully static where possible (ISR for freshness if needed).

---

## 7. Image Handling

- All images stored in `public/images/` organized by type: `stories/`, `dolls/`, `crochet/`, `site/`
- Use `<Image>` from `next/image` with proper `width`, `height`, `blurDataURL` (generate blur placeholders at build time)
- Support image galleries on detail pages — lightbox or elegant carousel
- Responsive images: provide multiple sizes
- Lazy load below the fold

---

## 8. Technical Requirements

### 8.1 Performance
- Lighthouse score ≥ 95 on all pages
- Static generation for all content pages
- ISR with 1-hour revalidation for the homepage
- Proper image optimization
- Minimal JavaScript shipped to client

### 8.2 Accessibility
- Semantic HTML (`<article>`, `<nav>`, `<main>`, `<header>`, `<footer>`)
- Proper heading hierarchy
- Alt text on all images (from YAML config)
- Keyboard navigation
- Focus styles that match the warm aesthetic
- ARIA labels where needed

### 8.3 SEO
- Dynamic `<title>` per page
- Meta descriptions from config
- OpenGraph images
- Structured data (JSON-LD) for creative works
- Canonical URLs

### 8.4 Responsive Design
- Mobile-first
- Gallery grids: 1 col mobile, 2 col tablet, 3 col desktop
- Comfortable reading measure (65-75ch) for story text
- Touch-friendly navigation

---

## 9. Project Structure

```
anas-compendium/
├── config/                    # YAML configuration files
│   ├── site.yaml              # Site-wide settings
│   ├── stories/               # One YAML per story
│   └── items/                 # One YAML per doll/crochet item
├── content/                   # MDX files for stories
│   └── stories/
├── public/
│   └── images/
│       ├── stories/
│       ├── dolls/
│       ├── crochet/
│       └── site/
├── src/
│   ├── app/                   # Next.js App Router pages
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── stories/
│   │   ├── dolls/
│   │   ├── crochet/
│   │   ├── about/
│   │   └── api/               # Optional API routes (search, etc.)
│   ├── components/            # Reusable UI components
│   │   ├── layout/            # Header, Footer, Navigation
│   │   ├── cards/             # StoryCard, ItemCard, FeaturedCard
│   │   ├── gallery/           # ImageGallery, Lightbox
│   │   └── ui/                # Button, Badge, Tag, Divider
│   ├── lib/                   # Core utilities
│   │   ├── config.ts          # YAML config loader
│   │   ├── content.ts         # Content type definitions
│   │   ├── db.ts              # SQLite/Drizzle setup
│   │   └── utils.ts           # Shared helpers
│   └── styles/
│       └── globals.css        # Tailwind directives + custom theme
├── drizzle/                   # Drizzle ORM schemas & migrations
├── tailwind.config.ts
├── next.config.ts
├── tsconfig.json
└── package.json
```

---

## 10. Step-by-Step Build Order

When building, follow this order:

1. **Scaffold** — `create-next-app` with TypeScript + Tailwind + App Router
2. **Config system** — Install `js-yaml`, write `src/lib/config.ts` to read/parse all YAML
3. **Type definitions** — `src/lib/content.ts` with full TypeScript types for all content shapes
4. **Database setup** — Drizzle ORM with SQLite, schema reflecting the YAML types (for search/filtering if needed, or skip DB entirely and go fully YAML-driven — your call; YAML-only is simpler and preferred for a portfolio)
5. **Layout shell** — Header, Footer, Navigation with warm aesthetic
6. **Homepage** — Config-driven sections
7. **Listing pages** — Grids with cards for stories, dolls, crochet
8. **Detail pages** — Individual story/item views with image galleries
9. **About page** — Artist info from config
10. **Polish** — Animations, transitions, dark mode, SEO, RSS, sitemap

---

## 11. Sample YAML Config Files to Generate

Create at least these starter configs so the app has content to render:

- `config/site.yaml` — full site config
- `config/stories/the-little-bears-journey.yaml`
- `config/stories/moonlight-lullaby.yaml`
- `config/items/flora-meadow-fairy.yaml` (children's doll)
- `config/items/elara-woodland-spirit.yaml` (adult doll)
- `config/items/sage-green-lace-shawl.yaml` (crochet)

---

## 12. Key Libraries

```json
{
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "js-yaml": "^4.1.0",
    "drizzle-orm": "^0.36.0",
    "better-sqlite3": "^11.0.0",
    "tailwindcss": "^3.4.0",
    "framer-motion": "^11.0.0",
    "sharp": "^0.33.0",
    "next-mdx-remote": "^5.0.0",
    "lucide-react": "^0.460.0"
  },
  "devDependencies": {
    "@types/better-sqlite3": "^7.6.0",
    "drizzle-kit": "^0.28.0",
    "typescript": "^5.6.0"
  }
}
```

---

## 13. Success Criteria

When complete, the site should:

- Feel like visiting an **artist's personal studio** online
- Every page looks handcrafted, warm, and inviting
- Zero hardcoded content — change anything via YAML
- Fast (95+ Lighthouse), accessible, SEO-friendly
- Works beautifully on mobile, tablet, and desktop
- Typography-forward design with generous whitespace
- Subtle, tasteful animations that enhance (not distract)

---

Build the entire project in one pass. Create all files — configs, components, pages, styles, types, and utilities. Make it beautiful. Make it feel like Ana made it.