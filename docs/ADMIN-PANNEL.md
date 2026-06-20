# Admin Panel

A WordPress-style content management system at `/admin`. Authenticated via JWT httpOnly cookies. Manages all site content: stories, items (dolls + crochet), custom pages, navigation, and site settings.

## Table of Contents

- [Authentication](#authentication)
- [Layout & Navigation](#layout--navigation)
- [Dashboard](#dashboard)
- [Stories CRUD](#stories-crud)
- [Items CRUD (Dolls + Crochet)](#items-crud-dolls--crochet)
- [Pages CRUD](#pages-crud)
- [Site Settings](#site-settings)
- [UI Component Library](#ui-component-library)
- [API Routes](#api-routes)
- [Server Actions](#server-actions)
- [Data Flow Diagrams](#data-flow-diagrams)

---

## Authentication

### Overview

The admin panel uses JWT-based authentication with httpOnly cookies. No client-side JavaScript touches the token — it's set by the server, verified in middleware, and inaccessible to XSS.

### Files

| File | Purpose |
|------|---------|
| `src/lib/auth/env.ts` | Reads `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `JWT_SECRET` from environment |
| `src/lib/auth/password.ts` | `hashPassword()` / `verifyPassword()` using bcryptjs (12 rounds) |
| `src/lib/auth/session.ts` | `createSession()`, `getSession()`, `clearSession()` — JWT cookie management |
| `src/lib/actions/auth.ts` | `loginAction`, `logoutAction`, `setupAction`, `checkSetupCompleted()`, `seedAdminUser()` |
| `src/middleware.ts` | Route protection — validates cookie on every `/admin/*` request |
| `src/app/admin/login/page.tsx` | Login form (renders `LoginForm` component) |
| `src/app/admin/setup/page.tsx` | First-time setup form (renders `SetupForm` component) |

### Environment Variables

```
ADMIN_USERNAME=ana
ADMIN_PASSWORD=compendium2026
JWT_SECRET=<random-secret>
```

All three are required. `JWT_SECRET` must be a secure random string (generated once, never rotated unless compromised).

### Login Flow

```mermaid
sequenceDiagram
    participant User
    participant LoginForm
    participant loginAction
    participant DB
    participant Cookie

    User->>LoginForm: Enter username + password
    LoginForm->>loginAction: FormData { username, password }
    loginAction->>DB: SELECT * FROM users WHERE username = ?
    DB-->>loginAction: user row (or null)
    loginAction->>loginAction: bcryptjs.compare(plaintext, hash)
    alt Invalid credentials
        loginAction-->>LoginForm: { message: "Invalid credentials" }
    else Valid
        loginAction->>loginAction: jwt.sign({ userId, username }, secret, 24h)
        loginAction->>Cookie: Set httpOnly cookie "admin_session"
        loginAction-->>User: redirect("/admin")
    end
```

### Session Details

- **Algorithm**: HS256 (HMAC with SHA-256)
- **Payload**: `{ userId: number, username: string, iat: number, exp: number }`
- **Expiry**: 24 hours from creation
- **Cookie flags**: `httpOnly`, `sameSite=lax`, `path=/`, `secure` (production only)

### Middleware (`src/middleware.ts`)

Runs on every `/admin/*` request:

```mermaid
flowchart TD
    A[Request /admin/*] --> B{Path is /admin/login or /admin/setup?}
    B -->|Yes| C{Has valid session?}
    C -->|Yes| D[Redirect to /admin]
    C -->|No| E[Allow — render page]
    B -->|No| F{Has valid session?}
    F -->|Yes| G[Allow — NextResponse.next()]
    F -->|No| H{Is API route?}
    H -->|Yes| I[Return 401 JSON]
    H -->|No| J[Redirect to /admin/login?from=...]
```

### First-Time Setup

1. On first run, no users exist in the database
2. Visiting `/admin/login` → `checkSetupCompleted()` returns false → redirects to `/admin/setup`
3. `SetupForm` collects username (3+ chars), password (8+ chars), confirm password
4. `setupAction` validates, double-checks no race condition, hashes password, inserts user, creates session
5. Redirects to `/admin`
6. Once a user exists, `/admin/setup` always redirects to `/admin/login`

### Security Notes

- Password comparison via bcryptjs is constant-time (safe against timing attacks)
- httpOnly cookies prevent XSS token theft
- Secure flag prevents HTTP transmission in production
- 24-hour expiry forces periodic re-authentication
- API routes return 401 JSON instead of redirecting (no infinite redirects)
- No password in code — all secrets via environment variables

---

## Layout & Navigation

### Files

| File | Purpose |
|------|---------|
| `src/app/admin/layout.tsx` | Shell: conditionally renders sidebar + header or bare login |
| `src/components/admin/Sidebar.tsx` | Fixed 240px dark sidebar with navigation groups |
| `src/components/admin/AdminHeader.tsx` | Top bar: username, View Site link, Logout button |

### Layout Logic

```
layout.tsx
  ├── getSession()
  ├── If null (login/setup): render {children} only (clean centered card)
  └── If session exists: render full admin shell
       ├── <Sidebar /> — fixed left, 240px on lg+, drawer on mobile
       ├── <div className="lg:pl-60"> — main content offset
       │    ├── <AdminHeader username={...} />
       │    └── <main>{children}</main>
```

**Key**: Auth guard is in middleware, NOT in layout. The layout never redirects — that would cause a redirect loop on `/admin/login` (which also runs through this layout).

### Sidebar Navigation Groups

```
Content:
  ├── Dashboard (/admin)
  ├── Stories (/admin/stories)
  ├── Items (/admin/items)
  └── Pages (/admin/pages)

Settings:
  └── Site Settings (/admin/settings)

Bottom:
  └── View Site (/) — opens public site in new tab
```

Active link detection via `usePathname()`. Mobile: hamburger toggle, overlay drawer.

### AdminHeader

Server component. Shows:
- "Logged in as {username}"
- "View Site" link (opens `/` in new tab)
- Logout form button (calls `logoutAction` server action)

---

## Dashboard

### File: `src/app/admin/page.tsx`

Content overview with quick actions. Marked `force-dynamic` (queries SQLite directly — can't prerender).

### Data

```
Promise.all([
  db.select({ count: count() }).from(stories)    → total stories
  db.select({ count: count() }).from(items)      → total items
  db.select({ count: count() }).from(pages)      → total pages
  db.select(...).from(stories).where(featured)   → featured stories
])
```

### Layout

```
┌─────────────────────────────────────────────────────┐
│  Dashboard                                          │
│                                                     │
│  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐           │
│  │Stories│  │Items │  │Pages │  │Featurd│           │
│  │  12   │  │  8   │  │  3   │  │   2   │           │
│  └──────┘  └──────┘  └──────┘  └──────┘           │
│                                                     │
│  Quick Actions:                                     │
│  [New Story] [New Item] [New Page]                  │
└─────────────────────────────────────────────────────┘
```

Each `StatCard` shows an icon (lucide-react), count, label, and links to the respective list view. Color variants: blue (stories), emerald (items), amber (pages), rose (featured).

---

## Stories CRUD

### Files

| File | Purpose |
|------|---------|
| `src/app/admin/stories/page.tsx` | List all stories (including drafts) |
| `src/app/admin/stories/new/page.tsx` | Create new story (Client Component form) |
| `src/app/admin/stories/[id]/page.tsx` | Edit existing story |
| `src/lib/actions/stories.ts` | `createStory`, `updateStory`, `deleteStory` server actions |
| `src/lib/validations.ts` | `storySchema` — Zod validation |

### List Page

Server component. Queries ALL stories (drafts included — admin list differs from public view):

```
db.select().from(stories).all()
```

Renders `DataTable` with columns:
- **Title** (linked to edit)
- **Slug**
- **Status** (draft / published — badge styled)
- **Published Date**
- **Actions** (Edit link, Delete button)

Delete uses browser `window.confirm()` → `deleteStory(id)` server action → `invalidateConfigCache()` → `revalidatePath('/admin/stories')` → `router.refresh()`.

### Create Flow

```mermaid
sequenceDiagram
    participant User
    participant NewStoryPage
    participant useFormDraft
    participant localStorage
    participant createStory
    participant DB

    User->>NewStoryPage: Open /admin/stories/new
    NewStoryPage->>useFormDraft: Check for existing draft
    useFormDraft->>localStorage: Read key "story-draft"
    alt Draft exists
        localStorage-->>NewStoryPage: Show DraftPrompt modal
        User->>NewStoryPage: Load or Discard
    end

    loop Every 5 seconds
        NewStoryPage->>localStorage: Save current form values
    end

    User->>NewStoryPage: Fill form + click Submit
    NewStoryPage->>createStory: FormData (all fields)
    createStory->>createStory: Validate with storySchema
    alt Invalid
        createStory-->>NewStoryPage: { errors, values } — red borders
    else Valid
        createStory->>DB: INSERT INTO stories (...)
        createStory->>createStory: invalidateConfigCache()
        createStory->>createStory: revalidatePath('/admin/stories')
        createStory-->>User: redirect('/admin/stories')
    end
```

### Form Fields

| Field | Component | Type |
|-------|-----------|------|
| Title | `FormField` | text (required) |
| Slug | `FormField` | text (auto-generated from title, editable) |
| Age Range Min | `FormField` | number |
| Age Range Max | `FormField` | number |
| Published Date | `FormField` | date (defaults to today) |
| Status | `FormField` | select (draft / published) |
| Featured | `FormField` | checkbox |
| Summary | `FormField` | textarea |
| Content | `RichTextEditor` | TipTap WYSIWYG HTML |
| Hero Image | `ImageUpload` | single image → URL string |
| Thumbnail | `ImageUpload` | single image → URL string |
| Tags | `TagInput` | array → `tags[]` hidden inputs |

### Draft Autosave (`useFormDraft` hook)

- On mount: checks `localStorage` for existing draft
- If found: shows `DraftPrompt` modal (Load / Discard)
- Periodic save: every 5 seconds while form is open
- Emergency save: `beforeunload` event (tab close) + component unmount
- On successful submit: clears draft via `sessionStorage` flag
- On validation error: restores draft if user clicks "Load" (takes precedence over error-preserved values)

### Delete Flow

```
DeleteButton (Client Component)
  ├── onClick → window.confirm("Delete this story?")
  ├── If confirmed → deleteStory(id) server action
  │    ├── db.delete(stories).where(eq(stories.id, id)).run()
  │    ├── invalidateConfigCache()
  │    └── revalidatePath('/admin/stories')
  └── router.refresh() → DataTable re-renders without deleted row
```

---

## Items CRUD (Dolls + Crochet)

### Files

| File | Purpose |
|------|---------|
| `src/app/admin/items/page.tsx` | List all items |
| `src/app/admin/items/new/page.tsx` | Create new item (Client Component) |
| `src/app/admin/items/[id]/page.tsx` | Edit existing item |
| `src/lib/actions/items.ts` | `createItem`, `updateItem`, `deleteItem` server actions |
| `src/lib/validations.ts` | `itemSchema` — discriminated union (doll | crochet) |

### Discriminated Union

Items use a Zod discriminated union based on the `type` field:

```typescript
const dollSchema = baseItemSchema.extend({
  type: z.literal("doll"),
  heightCm: z.coerce.number().min(0).optional(),
  weightG: z.coerce.number().min(0).optional(),
});

const crochetSchema = baseItemSchema.extend({
  type: z.literal("crochet"),
  dimensions: z.string().optional(),
  patternDifficulty: z.enum(["beginner", "easy", "intermediate", "advanced"]).optional(),
  yarnWeight: z.string().optional(),
  hookSize: z.string().optional(),
});

const itemSchema = z.discriminatedUnion("type", [dollSchema, crochetSchema]);
```

At runtime, Zod validates the correct optional fields based on the `type` value. TypeScript infers the specific type (`DollItem | CrochetItem`) for type-safe spread operations.

### Create Form

The form renders different fields based on a `itemType` state toggle:

**Type Selector** (radio buttons):
- Doll → shows: Height (cm), Weight (g)
- Crochet → shows: Dimensions, Pattern Difficulty, Yarn Weight, Hook Size (mm)

**Common Fields** (both types):
- Title, Slug, Category
- Price (USD), Sold checkbox
- Description, Care Instructions
- Materials (TagInput array)
- Techniques (TagInput array)
- Tags (TagInput)
- Images (ImageUpload — multiple, returns `{ src, alt }[]`)
- Status (draft / published / sold)
- Featured checkbox

### Status Values

```
draft      → Not visible to public
published  → Visible on public site
sold       → Visible but marked as sold (no purchase functionality)
```

### List Page

Same pattern as stories: `DataTable` with columns for Title, Slug, Type, Category, Status, Featured. Each row links to edit page.

---

## Pages CRUD

### Files

| File | Purpose |
|------|---------|
| `src/app/admin/pages/page.tsx` | List all pages |
| `src/app/admin/pages/new/page.tsx` | Simple form → redirects to live editor |
| `src/lib/actions/pages.ts` | `createPage`, `updatePage`, `deletePage`, `savePageLive` |
| `src/components/admin/LivePageEditor.tsx` | Full live editor (blocks + preview) |
| `src/components/admin/PageBuilder.tsx` | Drag-and-drop block builder |

### Create Flow (Unique: Redirects to Live Editor)

```
User visits /admin/pages/new
  ↓
Simple form: title, slug, status (draft/published), showInNav (checkbox)
  ↓
useActionState(createPage)
  ↓
createPage server action:
  ├── Validate with pageSchema
  ├── db.insert(pages).values({...})
  ├── invalidateConfigCache()
  └── Return { redirectTo: `/${slug}?edit` }  ← NOT redirect()
  ↓
useEffect watches state.redirectTo
  ↓
router.push(state.redirectTo)  ← Client-side navigation
  ↓
Lands on /[slug]?edit → renders LivePageEditor
```

**Why client-side navigation?** Server actions can't call `redirect()` inside `useActionState` because React 19 catches the thrown `NEXT_REDIRECT` signal as an error. The workaround: return a URL string, then `router.push()` in a `useEffect`.

### Live Editor → See [PAGE-BUILDER.md](./PAGE-BUILDER.md)

The live editor is a major subsystem. Full documentation in `PAGE-BUILDER.md`.

### Delete Flow

Same as stories/items: `window.confirm()` → `deletePage(id)` → `invalidateConfigCache()` → `revalidatePath()` → `router.refresh()`.

### List Page

`DataTable` with columns: Title, Slug, Status, Show in Nav. Edit links go to live editor (`/{slug}?edit`) rather than a form-based edit page.

---

## Site Settings

### Files

| File | Purpose |
|------|---------|
| `src/app/admin/settings/page.tsx` | Server Component: loads config, flattens to form values |
| `src/app/admin/settings/SettingsForm.tsx` | Client Component: renders settings form |
| `src/lib/actions/settings.ts` | `saveSiteConfig` server action |
| `src/lib/config.ts` | `getSiteConfig()` — reads from DB, no caching |
| `src/lib/validations.ts` | `siteConfigInputSchema` |

### Data Flow

```mermaid
sequenceDiagram
    participant User
    participant SettingsPage
    participant SettingsForm
    participant saveSiteConfig
    participant DB

    User->>SettingsPage: Open /admin/settings
    SettingsPage->>DB: getSiteConfig() — reads site_config table
    DB-->>SettingsPage: { site, artist, footer, navigation }
    SettingsPage->>SettingsPage: Flatten to form values
    SettingsPage-->>SettingsForm: { initialValues: { site_name, artist_name, ... } }

    User->>SettingsForm: Edit fields + nav order
    User->>SettingsForm: Click "Save Settings"
    SettingsForm->>saveSiteConfig: FormData (flat form)
    saveSiteConfig->>saveSiteConfig: Validate with siteConfigInputSchema
    saveSiteConfig->>saveSiteConfig: Serialize to JSON per section:
    Note over saveSiteConfig: site → { name, tagline, description }
    Note over saveSiteConfig: artist → { name, bio, photo, ... }
    Note over saveSiteConfig: footer → { tagline, copyrightText }
    Note over saveSiteConfig: navigation → { main: [...] }
    saveSiteConfig->>DB: upsertConfigValue(key, value) × 4
    saveSiteConfig->>saveSiteConfig: invalidateConfigCache()
    saveSiteConfig->>saveSiteConfig: revalidatePath('/')
    saveSiteConfig->>saveSiteConfig: revalidatePath('/admin/settings')
    saveSiteConfig-->>SettingsForm: { message: "Settings saved successfully" }

    SettingsForm->>SettingsForm: useEffect: detect success
    SettingsForm->>User: window.location.reload()
    Note over User: Full page refresh → fresh DB data
```

### Configuration Sections

| Section | Fields | DB Key |
|---------|--------|--------|
| **General** | Site Name, Tagline, Description | `site` |
| **Artist Profile** | Name, Bio, Photo URL, Contact Email, Instagram, Etsy, Website | `artist` |
| **Footer** | Tagline, Copyright Text | `footer` |
| **Navigation** | Ordered list of { label, href } items | `navigation` |

### Site Config Storage

The `site_config` table is a simple key-value store:

```
┌────────────┬──────────────────────────────────────────┐
│ key        │ value (JSON)                             │
├────────────┼──────────────────────────────────────────┤
│ site       │ {"name":"Ana's Compendium",...}          │
│ artist     │ {"name":"Ana Branco",...}                │
│ footer     │ {"tagline":"...",...}                    │
│ navigation │ {"main":[{"label":"Stories",...},...]}   │
└────────────┴──────────────────────────────────────────┘
```

### Save Behavior

- After successful save: `invalidateConfigCache()` + `revalidatePath()` + `window.location.reload()`
- Full page reload ensures fresh `getSiteConfig()` read from DB
- `getSiteConfig()` no longer uses module-level caching (removed due to dev-mode scoping issues between server action and page render)

### NavItemsEditor

Drag-and-drop reorderable list of navigation items. Stores serialized JSON in a hidden input:

```html
<input type="hidden" name="nav_items" value='[{"label":"Stories","href":"/stories"},...]' />
```

Move items up/down with arrow buttons. First item's "up" button disabled, last item's "down" button disabled.

---

## UI Component Library

All admin components live in `src/components/admin/`. Each is documented below.

### FormField

File: `src/components/admin/FormField.tsx`

Reusable form field wrapper used by ALL CRUD forms.

**Props:**
```typescript
interface FormFieldProps {
  label: string;
  name: string;
  type?: "text" | "number" | "email" | "url" | "textarea" | "select" | "date" | "checkbox";
  defaultValue?: string;
  value?: string;          // Controlled mode (value + onChange)
  onChange?: ChangeHandler; // Controlled mode
  placeholder?: string;
  helpText?: string;
  error?: string;
  required?: boolean;
  rows?: number;           // For textarea
  options?: { value: string; label: string }[]; // For select
}
```

**Render modes:**
- **Controlled**: pass `value` + `onChange` — component uses controlled `<input>` pattern
- **Uncontrolled**: pass `defaultValue` only — component uses React `defaultValue` pattern

**Error display**: Red border + red error text below the field.

### DataTable

File: `src/components/admin/DataTable.tsx`

Generic sortable table for list pages (stories, items, pages).

```typescript
interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  emptyMessage?: string;
  emptyCreateHref?: string;
  emptyCreateLabel?: string;
}
```

Features: status badge styling, edit link column, delete button integration, empty state with create link.

### RichTextEditor

File: `src/components/admin/RichTextEditor.tsx`

TipTap WYSIWYG editor wrapper.

**Toolbar**: Bold, Italic, Heading 2/3, Bullet List, Ordered List, Link, Undo, Redo.

**Props:**
```typescript
interface RichTextEditorProps {
  name: string;
  defaultValue?: string;  // Initial HTML
  onChange?: (html: string) => void;
}
```

Outputs HTML to a hidden `<input>` named by `name` prop.

### ImageUpload

File: `src/components/admin/ImageUpload.tsx`

Drag-and-drop + file picker image upload.

**Flow:**
1. User drops file or clicks to browse
2. Client validates MIME type (JPEG/PNG/WebP/GIF/SVG) and size (max 5MB)
3. POSTs to `/admin/api/upload` as FormData
4. Shows spinner while uploading
5. Returns `{ url: "/uploads/uuid.ext" }`
6. Appends URL to `urls` state array

**Props:**
```typescript
interface ImageUploadProps {
  name: string;
  defaultValue?: string;
  multiple?: boolean;
  onChange?: (urls: string[]) => void;
}
```

Stores as hidden inputs: `name="heroImage"` (single) or `name="images[]"` (multiple).

### TagInput

File: `src/components/admin/TagInput.tsx`

Chip-based tag editor.

- Type to add, Enter/comma confirms, Backspace removes last
- Tags displayed as removable chips
- Stores as hidden inputs: `<input type="hidden" name="tags[]" value="..." />`

### ConfirmDialog

File: `src/components/admin/ConfirmDialog.tsx`

Modal dialog for destructive actions. Cancel button + danger confirm button. Backdrop click dismisses.

### DeleteButton

File: `src/components/admin/DeleteButton.tsx`

Client component wrapping a server action. Shows `window.confirm()` dialog, calls server action on confirm, then `router.refresh()` to reload the parent page.

### DraftPrompt

File: `src/components/admin/DraftPrompt.tsx`

Modal shown when a draft is detected in localStorage. "Load Draft" restores saved form values. "Discard" clears localStorage and starts fresh.

### StatCard

File: `src/components/admin/StatCard.tsx`

Dashboard card: icon + count + label + link. Color variants via `color` prop (blue, emerald, amber, rose).

### Sidebar

File: `src/components/admin/Sidebar.tsx`

Client component. Fixed 240px sidebar on lg+, mobile drawer with hamburger toggle. Active link detection via `usePathname()`. Navigation groups: Content (Dashboard, Stories, Items, Pages) + Settings (Site Settings) + bottom View Site link.

### AdminHeader

File: `src/components/admin/AdminHeader.tsx`

Server component. Shows username, View Site link (opens `/`), Logout form button (calls `logoutAction`).

### NavItemsEditor

File: `src/components/admin/NavItemsEditor.tsx`

Reorderable navigation items list. Up/down arrow buttons to change order. Hidden input stores serialized JSON. Used only in Settings page.

### LoginForm

File: `src/components/admin/LoginForm.tsx`

Centered card with username + password fields. Optional `message` prop for error display. Used by `/admin/login` page.

### SetupForm

File: `src/components/admin/SetupForm.tsx`

First-time setup: username (3+ chars), password (8+ chars), confirm password. Used by `/admin/setup` page.

### useFormDraft Hook

File: `src/components/admin/useFormDraft.ts`

LocalStorage-based autosave for admin forms.

```typescript
function useFormDraft(options: {
  storageKey: string;
  fields: string[];
  onRestore?: (values: Record<string, string>) => void;
}): {
  hasDraft: boolean;
  loadDraft: () => Record<string, string>;
  discardDraft: () => void;
  saveDraft: (values: Record<string, string>) => void;
  clearDraft: () => void;
};
```

Saves on `beforeunload`, unmount, and periodic interval (5s). Filters out React Server Component internal fields (`$ACTION_*`).

---

## API Routes

### Upload: `POST /admin/api/upload`

**Auth**: Required (middleware returns 401 if no session).

**Request**: `FormData { file: File }`

**Validation**:
- MIME type: `image/jpeg`, `image/png`, `image/webp`, `image/gif`, `image/svg+xml`
- File size: max 5MB

**Response**:
```json
// Success (200)
{ "url": "/uploads/550e8400-e29b-41d4-a716-446655440000.jpg" }

// Error (400)
{ "error": "Only JPEG, PNG, WebP, GIF, and SVG files are allowed" }
```

Files saved to `public/uploads/` with UUID-generated filenames.

### Search: `GET /admin/api/search`

**Auth**: Required.

**Query params**:
- `q` — search term (min 2 chars)
- `type` — `"stories" | "items"`
- `ids` — comma-separated ID list (overrides `q`)

**Response**:
```json
{
  "results": [
    { "id": 1, "title": "The Brave Little Mouse" },
    { "id": 7, "title": "Moonlight Garden" }
  ]
}
```

Used by `CardsBlockConfig` to search and select content for card grid blocks.

---

## Server Actions

All admin mutations go through server actions in `src/lib/actions/`. Each follows the same pattern:

```typescript
async function actionName(_prev: FormState, formData: FormData): Promise<FormState> {
  await auth();                                    // 1. Verify session
  const raw = { /* extract from formData */ };     // 2. Extract
  const parsed = schema.safeParse(raw);            // 3. Validate
  if (!parsed.success) return { errors, message }; // 4. Return errors
  db.insert/update/delete(...);                    // 5. Mutate
  invalidateConfigCache();                         // 6. Clear cache
  revalidatePath(...);                             // 7. Revalidate
  return { message: "Success" } / redirect(...);   // 8. Respond
}
```

| Action | File | Returns |
|--------|------|---------|
| `createStory` | `stories.ts` | Errors or redirect |
| `updateStory` | `stories.ts` | Errors or redirect |
| `deleteStory` | `stories.ts` | Redirect |
| `createItem` | `items.ts` | Errors or redirect |
| `updateItem` | `items.ts` | Errors or redirect |
| `deleteItem` | `items.ts` | Redirect |
| `createPage` | `pages.ts` | `{ redirectTo }` or errors |
| `updatePage` | `pages.ts` | Errors or redirect |
| `deletePage` | `pages.ts` | Redirect |
| `savePageLive` | `pages.ts` | `LiveSaveResult` (no redirect) |
| `saveSiteConfig` | `settings.ts` | `{ message }` (no redirect) |
| `loginAction` | `auth.ts` | Redirect |
| `logoutAction` | `auth.ts` | Redirect + cookie clear |
| `setupAction` | `auth.ts` | Redirect |

---

## Data Flow Diagrams

### Story Creation (Complete Pipeline)

```
┌─────────────────────────────────────────────────────────────┐
│ 1. User visits /admin/stories/new                          │
│    ├── useFormDraft checks localStorage for existing draft │
│    └── DraftPrompt modal if found                          │
│                                                            │
│ 2. User fills form (fields + TipTap + uploads + tags)     │
│    ├── Title → auto-generates slug                         │
│    ├── Hero Image → ImageUpload → POST /admin/api/upload   │
│    ├── Content → RichTextEditor (TipTap)                   │
│    └── Tags → TagInput (chip editor)                       │
│                                                            │
│ 3. Every 5s: useFormDraft saves to localStorage            │
│                                                            │
│ 4. User clicks Submit                                      │
│    ├── formAction calls createStory(formData)              │
│    ├── createStory: extract → validate → insert            │
│    ├── invalidateConfigCache() + revalidatePath()          │
│    └── redirect('/admin/stories')                          │
│                                                            │
│ 5. On validation error:                                    │
│    ├── Errors returned → FormField shows red borders       │
│    └── Values preserved → form doesn't clear               │
│                                                            │
│ 6. On success:                                             │
│    ├── sessionStorage flag clears draft                    │
│    └── Redirects to list page → fresh DataTable            │
└─────────────────────────────────────────────────────────────┘
```

### Page Creation → Live Editor

```
┌─────────────────────────────────────────────────────────────┐
│ 1. User visits /admin/pages/new                            │
│    └── Simple form: title, slug, status, showInNav         │
│                                                            │
│ 2. User clicks "Create & Open Editor"                      │
│    ├── createPage: validate → insert                       │
│    └── Return { redirectTo: '/my-page?edit' }              │
│                                                            │
│ 3. useEffect → router.push('/my-page?edit')                │
│    └── Client-side navigation (avoids redirect() error)    │
│                                                            │
│ 4. LivePageEditor renders                                  │
│    ├── Top bar: title, status, save buttons                │
│    ├── Left panel: PageBuilder (drag-and-drop blocks)      │
│    └── Right area: BlockRendererClient (live preview)      │
│                                                            │
│ 5. User adds/edits/removes blocks                          │
│    ├── Block changes sync to localStorage every 5s         │
│    └── Preview updates immediately (live)                  │
│                                                            │
│ 6. User clicks "Save" or "Publish"                         │
│    ├── savePageLive(id, formData)                          │
│    ├── validate → db.update → revalidatePath               │
│    └── Toast: "Page saved successfully"                    │
│                                                            │
│ 7. User stays on edit page (no redirect)                   │
│    └── Can continue editing immediately                    │
└─────────────────────────────────────────────────────────────┘
```

### Settings Update

```
┌─────────────────────────────────────────────────────────────┐
│ 1. SettingsPage loads: getSiteConfig() → flatten           │
│    └── Passes initialValues to SettingsForm                │
│                                                            │
│ 2. SettingsForm renders with uncontrolled inputs            │
│    ├── defaultValue={initialValues.xxx} on all fields      │
│    └── NavItemsEditor for navigation order                 │
│                                                            │
│ 3. User edits + clicks "Save Settings"                     │
│    ├── saveSiteConfig: validate → serialize → upsert × 4   │
│    ├── invalidateConfigCache() + revalidatePath() × 2      │
│    └── Return { message: "Settings saved successfully" }   │
│                                                            │
│ 4. useEffect watches state.message                         │
│    └── If success: window.location.reload()                │
│                                                            │
│ 5. Full page refresh → fresh getSiteConfig() from DB       │
│    └── Form shows updated values                           │
└─────────────────────────────────────────────────────────────┘
```

### Authentication Flow

```
┌──────────────────────────────────────────────────────────┐
│ Middleware (every /admin/* request)                      │
│   ├── Read admin_session cookie                          │
│   ├── jwtVerify(token, secret)                           │
│   └── Route: allow / redirect / 401                      │
│                                                          │
│ Login:                                                   │
│   ├── LoginForm → loginAction                            │
│   ├── DB lookup + bcryptjs compare                       │
│   ├── createSession → httpOnly cookie                    │
│   └── redirect('/admin')                                 │
│                                                          │
│ Logout:                                                  │
│   ├── AdminHeader → logoutAction                         │
│   ├── clearSession → cookie maxAge=0                     │
│   └── redirect('/admin/login')                           │
│                                                          │
│ Setup (first run):                                       │
│   ├── Redirect → /admin/setup (no users)                 │
│   ├── SetupForm → setupAction                            │
│   ├── Validate + bcryptjs hash + insert user             │
│   ├── createSession → httpOnly cookie                    │
│   └── redirect('/admin')                                 │
└──────────────────────────────────────────────────────────┘
```

---

## Component Composition Patterns

### Form Pages (Stories, Items)

```
NewStoryPage (Client Component)
  ├── useActionState(createStory, initialState)
  ├── useFormDraft({ storageKey, onRestore })
  ├── <form action={formAction}>
  │    ├── <FormField name="title" ... />
  │    ├── <FormField name="slug" ... />
  │    ├── <ImageUpload name="heroImage" ... />
  │    ├── <ImageUpload name="thumbnail" ... />
  │    ├── <TagInput name="tags" ... />
  │    ├── <RichTextEditor name="content" ... />
  │    └── <button type="submit">Create Story</button>
  ├── <DraftPrompt /> (conditional)
  └── Error display (state.errors)
```

### List Pages (Stories, Items, Pages)

```
AdminStoriesPage (Server Component, force-dynamic)
  ├── db.select().from(stories).all()
  └── <DataTable data={rows} columns={...} />
       ├── Edit link per row → /admin/stories/[id]
       ├── DeleteButton per row → deleteStory(id)
       └── Empty state + create link
```

### Settings Page

```
SettingsPage (Server Component)
  ├── getSiteConfig() → flatten
  └── <SettingsForm initialValues={...} />
       ├── <FormField defaultValue={...} /> × 15
       ├── <NavItemsEditor initialItems={...} />
       └── useEffect → window.location.reload() on success
```

### Live Editor (Pages)

```
[dynamic route] (Server Component)
  ├── getPageBySlugForAdmin(slug)
  └── <LivePageEditor initialPage={...} />
       ├── Top bar: title, status, save buttons
       ├── <PageBuilder blocks={...} onBlocksChange={...} />
       │    ├── <DndContext>
       │    │    └── <SortableBlock /> × N
       │    │         ├── Drag handle
       │    │         ├── Expand/collapse
       │    │         └── <BlockConfigSwitch>  ← type-specific form
       │    └── <AddBlockButton>
       └── <BlockRendererClient blocks={...} />  (preview)
```

---

## Key Design Patterns

1. **Server Actions for all mutations**: No REST endpoints for CRUD — all form submissions go through server actions. Clean type-safe contract between client and server.

2. **force-dynamic on list pages**: All admin list pages are `force-dynamic` because they query SQLite directly (better-sqlite3 is synchronous, can't prerender).

3. **Client-side redirect for page creation**: `createPage` returns `{ redirectTo }` instead of calling `redirect()` because React 19's `useActionState` catches the `NEXT_REDIRECT` signal.

4. **No redirect for live save**: `savePageLive` returns a result object (no redirect) so the user stays on the edit page and can continue editing.

5. **Full page reload for settings**: After `saveSiteConfig`, the page does `window.location.reload()` to ensure `getSiteConfig()` re-reads from DB (module-level caching issues in dev mode).

6. **localStorage autosave**: `useFormDraft` hook and `LivePageEditor` both use localStorage for draft persistence — protects against accidental browser close.

7. **Component composition over inheritance**: All admin components are flat, composable functions. No class components, no inheritance hierarchies.

---

## Database Schema (Admin Tables)

```sql
-- users table (for admin auth)
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- site_config table (key-value store)
CREATE TABLE site_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- stories, items, pages tables (CRUD content)
-- See drizzle/schema.ts for full definitions
```

---

## See Also

- [PAGE-BUILDER.md](./PAGE-BUILDER.md) — Live page editor and block system
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Overall project architecture
- [TECH-STACK.md](./TECH-STACK.md) — Dependencies and versions
- [CONVENTIONS.md](./CONVENTIONS.md) — Coding conventions
