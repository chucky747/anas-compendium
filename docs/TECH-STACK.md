# Tech Stack

## Languages

| Language | Why |
|----------|-----|
| **TypeScript** (strict mode) | Type safety across the entire codebase. Catches bugs at compile time. Excellent IDE support. Required by Next.js for App Router patterns. |

No `any` without explicit justification. All config, database queries, and component props are fully typed.

## Framework

| Framework | Version | Why |
|-----------|---------|-----|
| **Next.js 15** (App Router) | ^15.0.0 | React Server Components, file-based routing, static generation (`generateStaticParams`), ISR, `next/image`, `next/font`, built-in SEO primitives. The App Router is the only supported paradigm — no Pages Router code. |

## Key Dependencies

| Package | Version | Purpose | Why |
|---------|---------|---------|-----|
| `react` | ^19.0.0 | UI library | Required by Next.js 15. RSC architecture built on React 19. |
| `react-dom` | ^19.0.0 | DOM rendering | Required by Next.js 15. |
| `js-yaml` | ^4.1.0 | YAML parsing | Parse `config/*.yaml` files at build/dev time. Lightweight, well-maintained, pure JS. |
| `drizzle-orm` | ^0.36.0 | Type-safe ORM | TypeScript-first SQL toolkit. Lightweight, great SQLite support, no code generation needed for queries. |
| `better-sqlite3` | ^11.0.0 | SQLite driver | Synchronous, fast, embedded SQLite for Node.js. No separate database server. Perfect for a static portfolio. |
| `tailwindcss` | ^3.4.0 | Utility-first CSS | Highly customizable design tokens via `tailwind.config.ts`. Warm palette, custom shadows, font stacks — all configured, not hand-written. |
| `framer-motion` | ^11.0.0 | Animation library | Subtle, tasteful animations (hover lift, page transitions, lightbox). Declarative API, works with React Server Components via `"use client"` boundaries. |
| `sharp` | ^0.33.0 | Image optimization | Required by `next/image` for production image processing. Generates optimized formats (WebP, AVIF) and blur placeholders. |
| `next-mdx-remote` | ^5.0.0 | MDX rendering | Renders MDX content (story text with inline illustrations) in Server Components. Secure — compiles MDX on the server, not the client. |
| `lucide-react` | ^0.460.0 | Icon library | Feather-style icons. Lightweight, tree-shakeable, consistent. Used for social links, UI controls, decorative elements, and admin panel. |

## Admin CMS Dependencies

These are only loaded on `/admin` routes and don't affect the public site's bundle size.

| Package | Version | Purpose | Why |
|---------|---------|---------|-----|
| `bcryptjs` | ^2.4.3 | Password hashing | Pure JS bcrypt implementation. Hashes admin password at 12 rounds before storing in SQLite. |
| `jose` | ^5.9.0 | JWT signing/verification | Web Crypto-friendly JWT library. Creates HS256 httpOnly session cookies (24h expiry, path `/admin`). No Node.js crypto dependency. |
| `zod` | ^3.24.0 | Form validation | Runtime validation for all admin CRUD operations. Shared between Server Actions and client forms. |
| `@tiptap/react` | ^2.11.0 | Rich text editor | Headless WYSIWYG editor framework. Used for story content and custom page editing. |
| `@tiptap/starter-kit` | ^2.11.0 | TipTap extensions | Bundles Bold, Italic, Heading, List, Code, and other basic extensions. |
| `@tiptap/extension-link` | ^2.11.0 | Link extension | Adds link creation/editing to the TipTap toolbar. |

## Development Tools

| Tool | Purpose | Config |
|------|---------|--------|
| **TypeScript** (`tsc --noEmit`) | Static type checking | `tsconfig.json` — strict mode, `noUncheckedIndexedAccess`, `noImplicitReturns` |
| **ESLint** | Code linting | `next lint` — Next.js ESLint config (includes React, TypeScript, and accessibility rules) |
| **Prettier** | Code formatting | Via ESLint config (no standalone Prettier config unless needed) |
| **drizzle-kit** | Schema management | `^0.28.0` — generates SQL migrations from `drizzle/schema.ts`, pushes schema to SQLite |
| **tsx** | TypeScript execution | Runs `scripts/seed.ts` directly without a separate compile step |

## Infrastructure

| Component | Version | Purpose |
|-----------|---------|---------|
| **SQLite** | 3.x (via better-sqlite3) | Embedded database. Single file (`data/compendium.db`). No server, no network, zero configuration. |
| **Node.js** | ≥20 | Required by Next.js 15. LTS version recommended. |
| **Vercel** (target) | — | Deployment platform. Native Next.js support, ISR, edge functions. Or Docker on VPS. |

## Version Policy

- **All production dependencies are pinned** (`^` ranges in `package.json` with `package-lock.json` committed).
- **Node.js version** specified in `.nvmrc` and `package.json` `engines` field.
- **Renovate** recommended for automated dependency updates — not configured by default.
- **Security audits**: run `npm audit` regularly. No dependencies with known critical/high vulnerabilities.
