<!-- <p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/images/site/logo-dark.png">
    <img alt="Ana's Compendium" src="public/images/site/logo-light.png" width="240">
  </picture>
</p> -->

<p align="center">
  <em>A warm, artisanal portfolio — handcrafted dolls, crochet creations, and children's stories.</em>
</p>

<p align="center">
  <a href="#-features"><strong>Features</strong></a> ·
  <a href="#-tech-stack"><strong>Tech Stack</strong></a> ·
  <a href="#-getting-started"><strong>Getting Started</strong></a> ·
  <a href="#-project-structure"><strong>Structure</strong></a> ·
  <a href="#-the-admin-panel"><strong>Admin Panel</strong></a> ·
  <a href="#-documentation"><strong>Docs</strong></a>
</p>

<br>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?logo=next.js&logoColor=white" alt="Next.js 15">
  <img src="https://img.shields.io/badge/TypeScript-5-blue?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19">
  <img src="https://img.shields.io/badge/SQLite-embedded-003B57?logo=sqlite&logoColor=white" alt="SQLite">
  <img src="https://img.shields.io/badge/Drizzle-ORM-C5F74F?logo=drizzle&logoColor=black" alt="Drizzle ORM">
  <img src="https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwind-css&logoColor=white" alt="Tailwind">
</p>

---

## ✨ Features

### For Visitors
- **Stories** — Illustrated children's stories with MDX-powered rich text
- **Dolls & Crochet** — Beautiful gallery of handcrafted items with specs, materials, and techniques
- **Tag filtering & full-text search** — Find exactly what you're looking for
- **Responsive design** — Looks gorgeous on every screen size
- **Warm artisanal aesthetic** — Serif typography, earthy palette, generous whitespace

### For the Artist (Admin Panel)
- **🖊️ WordPress-style CMS** at `/admin` — full content management, no headless CMS needed
- **🔐 JWT authentication** — httpOnly cookies, bcrypt password hashing, secure by default
- **📝 Rich text editing** — TipTap WYSIWYG editor for stories and custom pages
- **🧱 Drag-and-drop Page Builder** — Compose custom pages from 8 block types
- **🖼️ Image uploads** — Drag-and-drop upload with automatic optimization
- **📊 Dashboard** — Quick stats, featured content, one-click actions
- **⚙️ Site settings** — Navigation, artist profile, footer, homepage — all configurable live
- **💾 Autosave drafts** — localStorage-backed draft recovery, never lose your work
- **🏷️ Tag & category management** — Organize content with chip-based tag editor

<br>

> [!NOTE]
> **Zero external services.** The admin panel, database, and public site all run in a single Next.js process. No separate CMS, no third-party auth, no API gateways.

---

## 🛠 Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| **Framework** | [Next.js 15](https://nextjs.org/) (App Router) | React Server Components, file-based routing, ISR, `next/image` |
| **Language** | [TypeScript](https://www.typescriptlang.org/) (strict) | End-to-end type safety, excellent IDE support |
| **Database** | [SQLite](https://sqlite.org/) via [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) | Embedded, zero-config, single-file database |
| **ORM** | [Drizzle ORM](https://orm.drizzle.team/) | Type-safe queries, lightweight, great SQLite support |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) | Utility-first, custom design tokens, no CSS-in-JS |
| **Auth** | [jose](https://github.com/panva/jose) + [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | JWT httpOnly cookies, HS256, 12-round password hashing |
| **Validation** | [Zod](https://zod.dev/) | Runtime form & API validation, shared schemas |
| **Rich Text** | [TipTap](https://tiptap.dev/) | Headless WYSIWYG editor with custom extensions |
| **Drag & Drop** | [dnd-kit](https://dndkit.com/) | Accessible, performant drag-and-drop for the Page Builder |
| **Animation** | [Framer Motion](https://www.framer.com/motion/) | Subtle hover, page transition, and lightbox animations |
| **Icons** | [Lucide](https://lucide.dev/) | Feather-style icons, tree-shakeable |
| **Content** | [MDX](https://mdxjs.com/) via [next-mdx-remote](https://github.com/hashicorp/next-mdx-remote) | Inline illustrations in story content |

Full dependency list and rationale in [`docs/TECH-STACK.md`](docs/TECH-STACK.md).

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 20
- **npm** ≥ 10 (or your preferred package manager)

### Setup

```bash
# 1. Clone the repository
git clone https://github.com/anabranco/anas-compendium.git
cd anas-compendium

# 2. Install dependencies
npm install

# 3. Create your environment file
cp .env.example .env.local

# 4. Seed the database (imports YAML config into SQLite)
npm run seed

# 5. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the public site.

### First Admin Login

1. Visit [http://localhost:3000/admin](http://localhost:3000/admin)
2. On first run, you'll be redirected to `/admin/setup`
3. Create your admin credentials
4. You're in! 🎉

### Available Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | TypeScript type checking |
| `npm run seed` | Seed DB from YAML config files |
| `npm run db:generate` | Generate Drizzle migrations |

---

## 📁 Project Structure

```
anas-compendium/
├── config/                   # YAML content files (seed source)
│   ├── site.yaml             #   Site settings, nav, homepage, SEO
│   ├── stories/              #   One YAML per story
│   └── items/                #   One YAML per item (doll / crochet)
├── content/
│   └── stories/              # MDX long-form story content
├── data/                     # SQLite database (compendium.db)
├── public/
│   ├── images/               # Content images by type
│   └── uploads/              # Admin-uploaded images (UUID-named)
├── src/
│   ├── app/                  # Next.js App Router pages
│   │   ├── stories/          #   Public story pages
│   │   ├── dolls/            #   Public doll gallery
│   │   ├── crochet/          #   Public crochet gallery
│   │   ├── about/            #   Artist bio & contact
│   │   ├── search/           #   Full-text search
│   │   ├── tags/[tag]/       #   Tag-filtered listing
│   │   ├── [slug]/           #   CMS-created custom pages
│   │   └── admin/            #   🔐 Admin CMS
│   │       ├── login/        #     Authentication
│   │       ├── stories/      #     Stories CRUD
│   │       ├── items/        #     Items CRUD (dolls + crochet)
│   │       ├── pages/        #     Custom pages + live editor
│   │       ├── settings/     #     Site configuration
│   │       └── api/          #     Upload & search endpoints
│   ├── components/
│   │   ├── layout/           #   Navigation, header, footer
│   │   ├── cards/            #   StoryCard, ItemCard, FeaturedCard
│   │   ├── blocks/           #   Block renderers (8 block types)
│   │   ├── gallery/          #   ImageGallery, Lightbox
│   │   └── admin/            #   Admin UI components (18+)
│   │       └── BlockConfig/  #     Per-block-type config forms
│   ├── lib/
│   │   ├── config.ts         #   Site config loader
│   │   ├── blocks.ts         #   Block type system
│   │   ├── db.ts             #   Drizzle + SQLite connection
│   │   ├── validations.ts    #   Zod schemas
│   │   ├── auth/             #   JWT + password utilities
│   │   └── actions/          #   Server Actions (14 actions)
│   └── styles/
│       └── globals.css       #   Tailwind + custom design tokens
├── drizzle/                  # Drizzle schema & migrations
├── scripts/
│   └── seed.ts               # YAML → SQLite seeder
└── docs/                     # Full documentation
```

---

## 🎛 The Admin Panel

A full WordPress-style content management system lives at `/admin`. Every aspect of the site is editable without touching code.

### Dashboard
Quick overview of stories, items, pages, and featured content — with one-click shortcuts to create new content.

### Content CRUD
Create, edit, and delete stories, dolls, crochet items, and custom pages. All forms include:
- TipTap rich text editor for HTML content
- Drag-and-drop image upload with preview
- Tag chip editor for categories and techniques
- Slug auto-generation from titles
- Draft/published/sold status management
- localStorage autosave with draft recovery

### Page Builder 🧱
Compose custom pages with **8 block types** in a live drag-and-drop editor:

| Block | Description |
|-------|-------------|
| **Hero** | Full-width image with overlay title & subtitle |
| **Gallery** | Responsive image grid |
| **Text** | Rich text content via TipTap |
| **Specs** | Key-value specification table |
| **Tags** | Tag chip display |
| **CTA** | Call-to-action button (primary/secondary) |
| **Cards** | Grid of story/item cards with search |
| **Embed** | Custom HTML/embed (sandboxed) |

The Page Builder features **live preview** — edit your blocks on the left, see the rendered result on the right in real time.

### Site Settings
Configure everything from one page:
- Site name, tagline, description
- Artist profile (bio, photo, social links)
- Navigation menu (drag-and-drop reorder)
- Footer content
- SEO metadata

---

## 📚 Documentation

All documentation lives in [`docs/`](docs/):

| Doc | Topic |
|-----|-------|
| [`ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Project structure, data flow, component patterns |
| [`TECH-STACK.md`](docs/TECH-STACK.md) | Every dependency with rationale |
| [`CONVENTIONS.md`](docs/CONVENTIONS.md) | Coding conventions and patterns |
| [`ADMIN-PANNEL.md`](docs/ADMIN-PANNEL.md) | Admin CMS — auth, CRUD, settings, components |
| [`PAGE-BUILDER.md`](docs/PAGE-BUILDER.md) | Block system, live editor, creating new block types |

These docs are maintained for both humans and AI agents — every code change updates the corresponding doc.

---

## 🔒 Security

- JWT tokens in **httpOnly cookies** — inaccessible to XSS
- Bcrypt password hashing at **12 rounds**
- All admin routes protected by **middleware** (401 for API, redirect for pages)
- HTML/sanitize-html for embed block content
- Rate-limited API endpoints
- No secrets in code — all credentials via environment variables
- Principle of least privilege throughout

---

## 🎨 Design Philosophy

The public site is **warm, artisanal, and content-first**:
- Serif typography (Playfair Display + Inter)
- Earthy, muted color palette
- Generous whitespace and breathing room
- Subtle framer-motion animations
- Responsive down to 320px

The admin panel is **clean, functional, and efficient**:
- Indigo accent color
- Dark sidebar with icon navigation
- White cards on light gray background
- Zero unnecessary animations
- Mobile-responsive with hamburger drawer

---

## 📄 License

MIT © Ana Branco

---

<p align="center">
  <sub>Built with ❤️ by hand — just like the dolls.</sub>
</p>
