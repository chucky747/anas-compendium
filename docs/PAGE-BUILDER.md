# Page Builder

A drag-and-drop, block-based page builder for creating custom pages. Pages are composed of ordered blocks — hero images, galleries, text, specifications, tags, CTAs, card grids, and embeds. The builder provides a live preview while editing, with all changes persisted to SQLite via server actions.

## Table of Contents

- [Overview](#overview)
- [Block Type System](#block-type-system)
- [LivePageEditor Architecture](#livepageeditor-architecture)
- [PageBuilder Component](#pagebuilder-component)
- [Block Configuration Components](#block-configuration-components)
- [Block Renderers (Public Site)](#block-renderers-public-site)
- [Data Flow](#data-flow)
- [Creating a New Block Type](#creating-a-new-block-type)

---

## Overview

### Files

| File | Purpose |
|------|---------|
| `src/lib/blocks.ts` | Block type definitions, default data factories, validation |
| `src/components/admin/PageBuilder.tsx` | Drag-and-drop block manager (admin sidebar) |
| `src/components/admin/LivePageEditor.tsx` | Full page editor: top bar + sidebar + preview |
| `src/components/admin/SortableBlock.tsx` | Single draggable block in the builder |
| `src/components/admin/BlockConfig/*.tsx` | Configuration forms for each block type |
| `src/components/blocks/BlockRendererClient.tsx` | Live preview in the editor (client-side) |
| `src/components/blocks/BlockRenderer.tsx` | Public-facing renderer (server component) |
| `src/lib/actions/pages.ts` | `createPage`, `savePageLive` server actions |

### How It Works

```
Page creation:  /admin/pages/new  →  minimal form  →  redirect to /[slug]?edit
                                                         ↓
Page editing:   /[slug]?edit  →  LivePageEditor
                                   ├── Top bar: title, status, save buttons
                                   ├── Left panel 380px: PageBuilder
                                   │    └── Drag-and-drop block list
                                   └── Right area: live preview (BlockRendererClient)
```

Blocks are stored as a JSON array in the `blocks` column of the `pages` table. The `PageBuilder` serializes the array to a hidden form field, and `savePageLive` persists it to the database.

---

## Block Type System

### Definition (`src/lib/blocks.ts`)

```typescript
export const BLOCK_TYPES = [
  "hero",
  "gallery",
  "text",
  "specs",
  "tags",
  "cta",
  "cards",
  "embed",
] as const;

export type BlockType = (typeof BLOCK_TYPES)[number];
```

### Block Data Shapes

Each block type has a specific data interface. The combined type is a discriminated union:

```typescript
export type BlockData =
  | HeroBlockData
  | GalleryBlockData
  | TextBlockData
  | SpecsBlockData
  | TagsBlockData
  | CTAButtonBlockData
  | CardsBlockData
  | EmbedBlockData;
```

| Block Type | Data Interface | Description |
|------------|---------------|-------------|
| `hero` | `{ image: string; alt?: string; title?: string; subtitle?: string }` | Full-width hero image with optional overlay text |
| `gallery` | `{ images: { src: string; alt: string }[] }` | Image gallery grid |
| `text` | `{ html: string }` | Rich text content (TipTap HTML) |
| `specs` | `{ rows: { key: string; value: string }[] }` | Key-value specification table |
| `tags` | `{ items: string[] }` | Tag chips display |
| `cta` | `{ text: string; href: string; variant: "primary" \| "secondary" }` | Call-to-action button |
| `cards` | `{ type: "stories" \| "items"; ids: number[] }` | Grid of content cards (stories or items) |
| `embed` | `{ html: string }` | Raw HTML/embed code (sanitized on render) |

### PageBlock Structure

```typescript
export interface PageBlock {
  id: string;       // crypto.randomUUID() — client-side unique ID
  type: BlockType;  // One of the 8 block types
  order: number;    // 0-based display position
  data: BlockData;  // Type-specific data (discriminated union)
}
```

### Default Data Factories

`getDefaultBlockType(type)` returns sensible defaults for new blocks:

| Type | Default |
|------|---------|
| `hero` | `{ image: "", alt: "" }` |
| `gallery` | `{ images: [] }` |
| `text` | `{ html: "" }` |
| `specs` | `{ rows: [{ key: "", value: "" }] }` |
| `tags` | `{ items: [] }` |
| `cta` | `{ text: "Learn More", href: "", variant: "primary" }` |
| `cards` | `{ type: "items", ids: [] }` |
| `embed` | `{ html: "" }` |

### Validation

```typescript
export function parseBlocks(raw: unknown): PageBlock[]
```

Validates a raw JSON string as a `PageBlock[]`. Returns an empty array if parsing fails or blocks are malformed. Used server-side when reading from the database.

---

## LivePageEditor Architecture

### File: `src/components/admin/LivePageEditor.tsx`

Three-zone layout:

```
┌──────────────────────────────────────────────────────────────┐
│  TOP BAR (dark background, full width)                      │
│  [← Exit]  Title: [__________]  Status: [draft ▼]  [Save]  │
│  [☰] toggle sidebar                                         │
├──────────────────┬───────────────────────────────────────────┤
│  LEFT PANEL      │  RIGHT AREA (live preview)               │
│  (380px)         │                                           │
│                  │  ┌─────────────────────────────────────┐  │
│  PAGE SETTINGS   │  │                                     │  │
│  ─────────────   │  │     BlockRendererClient             │  │
│  Show in Nav: ☑  │  │     (renders blocks as HTML)        │  │
│                  │  │                                     │  │
│  PAGE BUILDER    │  │                                     │  │
│  ─────────────   │  │                                     │  │
│  ┌────────────┐  │  │                                     │  │
│  │ ≡ Hero     │  │  │                                     │  │
│  │   block    │  │  └─────────────────────────────────────┘  │
│  └────────────┘  │                                           │
│  ┌────────────┐  │                                           │
│  │ ≡ Text     │  │                                           │
│  │   block    │  │                                           │
│  └────────────┘  │                                           │
│  [+ Add Block]  │                                           │
└──────────────────┴───────────────────────────────────────────┘
```

### State Management

```typescript
// Form state (synced to localStorage)
const [title, setTitle] = useState(initialPage.title);
const [status, setStatus] = useState<"draft" | "published" | "sold">(initialPage.status);
const [showInNav, setShowInNav] = useState(initialPage.showInNav);
const [blocks, setBlocks] = useState<PageBlock[]>(initialPage.blocks);

// Save state
const [saving, setSaving] = useState(false);
const [toast, setToast] = useState<{ type, message } | null>(null);

// Sidebar toggle
const [sidebarOpen, setSidebarOpen] = useState(true);
```

### localStorage Autosave

- **Restore on mount**: Reads `live-editor:{pageId}` from localStorage
- **Periodic save**: Every 5 seconds, saves `{ title, status, showInNav, blocks }`
- **Emergency save**: On `beforeunload` (tab close) and component unmount
- **Dirty tracking**: `isDirty` ref — only saves if changes exist
- **Clear on success**: Clears localStorage after successful server save

### Save Flow

```
User clicks "Save Draft" or "Publish"
  ↓
handleSave(newStatus?)
  ├── setSaving(true)
  ├── Create FormData { title, slug, content, status, showInNav, blocks }
  ├── savePageLive(id, formData)  ← Server action
  │    ├── auth() — verify session
  │    ├── Validate with pageSchema (Zod)
  │    ├── db.update(pages).set({...}).where(eq(pages.id, id))
  │    └── Return { success: true, message: "Page saved" }
  ├── If success:
  │    ├── Clear localStorage draft
  │    ├── Set isDirty = false
  │    └── Show success toast (auto-dismiss 4s)
  └── If error:
       └── Show error toast
```

**Key difference from other CRUD**: `savePageLive` does NOT redirect. The user stays on the edit page and can continue editing immediately.

### beforeunload Warning

When `isDirty` is true and the user tries to close the tab or navigate away, the browser shows a confirmation dialog.

---

## PageBuilder Component

### File: `src/components/admin/PageBuilder.tsx`

The drag-and-drop block management panel.

### Props

```typescript
interface PageBuilderProps {
  blocks: PageBlock[];
  onBlocksChange: (blocks: PageBlock[]) => void;
}
```

### Internal Flow

```
PageBuilder
  ├── State: blocks (synced from props)
  │
  ├── Hidden input:
  │    <input type="hidden" name="blocks" value={JSON.stringify(blocks)} />
  │
  ├── DndContext wrapper (dnd-kit)
  │    ├── onDragEnd → reorder blocks array → onBlocksChange(updated)
  │    └── SortableContext (vertical list strategy)
  │         └── SortableBlock × N
  │              ├── Drag handle (≡ icon)
  │              ├── Expand/collapse (▸/▾)
  │              ├── Block type label
  │              ├── Delete button (trash)
  │              └── If expanded: config form
  │
  └── Add Block button + dropdown menu
       └── Lists all 8 block types with icons + labels
```

### Block Operations

| Operation | Function | Description |
|-----------|----------|-------------|
| Add block | `addBlock(type)` | Creates new block with default data, appends to end |
| Remove block | `removeBlock(id)` | Filters out block by ID |
| Reorder | `handleDragEnd(event)` | dnd-kit `arrayMove()` reorders |
| Update data | `updateBlock(id, partialData)` | Merges partial data into block.data |
| Expand | `toggleExpanded(id)` | Shows/hides config form |

### Block Serialization

The blocks array is serialized to JSON and stored in a hidden input:

```html
<input type="hidden" name="blocks" value='[{"id":"abc123","type":"hero","order":0,"data":{...}}]' />
```

When the form is submitted, this JSON is included in the FormData and saved to the database.

---

## Block Configuration Components

Each block type has a dedicated config component in `src/components/admin/BlockConfig/`. These are rendered inside `SortableBlock` when the block is expanded.

### BlockConfigSwitch

Routes to the correct config component based on `block.type`:

```typescript
function BlockConfigSwitch({ type, data, onChange }) {
  switch (type) {
    case "hero":    return <HeroBlockConfig data={data} onChange={onChange} />;
    case "gallery": return <GalleryBlockConfig data={data} onChange={onChange} />;
    case "text":    return <TextBlockConfig data={data} onChange={onChange} />;
    case "specs":   return <SpecsBlockConfig data={data} onChange={onChange} />;
    case "tags":    return <TagsBlockConfig data={data} onChange={onChange} />;
    case "cta":     return <CTAButtonBlockConfig data={data} onChange={onChange} />;
    case "cards":   return <CardsBlockConfig data={data} onChange={onChange} />;
    case "embed":   return <EmbedBlockConfig data={data} onChange={onChange} />;
  }
}
```

### Config Component Pattern

All config components follow the same pattern:

```
ConfigComponent
  ├── Props: { data: SpecificBlockData; onChange: (data: SpecificBlockData) => void }
  ├── Renders form fields for the block's data shape
  └── onChange handlers call: onChange({ ...data, field: newValue })
```

### HeroBlockConfig

```
┌──────────────────────────────┐
│  Hero Image                  │
│  ┌────────────────────────┐  │
│  │   [Drop image here]    │  │  ← ImageUpload
│  │        or click        │  │
│  └────────────────────────┘  │
│                              │
│  Overlay Title: [_________]  │  ← Input
│  Overlay Subtitle: [______]  │  ← Input
│  Alt Text: [______________]  │  ← Input
└──────────────────────────────┘
```

### GalleryBlockConfig

```
┌──────────────────────────────┐
│  Gallery Images              │
│  ┌────────────────────────┐  │
│  │   [Drop images here]   │  │  ← ImageUpload (multiple)
│  └────────────────────────┘  │
│  ┌────────────────────────┐  │
│  │  img1.jpg       [×]    │  │  ← Preview with remove
│  │  img2.jpg       [×]    │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
```

### TextBlockConfig

```
┌──────────────────────────────┐
│  Rich Text                   │
│  ┌────────────────────────┐  │
│  │  [B] [I] [H2] [H3]    │  │  ← TipTap toolbar
│  │  [•] [1.] [🔗] [↩][↪]│  │
│  │                        │  │
│  │  Type your content...  │  │  ← RichTextEditor
│  │                        │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
```

### SpecsBlockConfig

```
┌──────────────────────────────┐
│  Specifications              │
│  ┌─────────┬──────────────┐  │
│  │ Key     │ Value        │  │
│  ├─────────┼──────────────┤  │
│  │ [_____] │ [__________] │  │  ← Dynamic rows
│  │ [_____] │ [__________] │  │
│  │ [_____] │ [__________] │  │
│  └─────────┴──────────────┘  │
│  [+ Add Row]                 │
└──────────────────────────────┘
```

### TagsBlockConfig

```
┌──────────────────────────────┐
│  Tags                        │
│  ┌────────────────────────┐  │
│  │ [handmade] [crochet]   │  │  ← TagInput (chip editor)
│  │ [gift]                 │  │
│  │ [___________________]  │  │  ← Type to add
│  └────────────────────────┘  │
└──────────────────────────────┘
```

### CTAButtonBlockConfig

```
┌──────────────────────────────┐
│  Call to Action              │
│  Button Text: [___________]  │  ← Input
│  Link URL: [_____________]   │  ← Input
│  Style: ○ Primary  ○ Secondary│  ← Radio buttons
└──────────────────────────────┘
```

### CardsBlockConfig

```
┌──────────────────────────────┐
│  Card Grid                   │
│  Content Type: ○ Stories ○ Items│  ← Radio buttons
│                              │
│  Search: [_______________]   │  ← Debounced search (300ms)
│                              │
│  Search Results:             │
│  ┌────────────────────────┐  │
│  │ The Brave Mouse  [+]   │  │  ← Click to add
│  │ Moonlight Garden [+]   │  │
│  └────────────────────────┘  │
│                              │
│  Selected Cards:             │
│  ┌────────────────────────┐  │
│  │ The Brave Mouse   [×]  │  │  ← Remove button
│  │ Moonlight Garden  [×]  │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
```

**Search flow**:
1. User types query (min 2 chars) → debounced 300ms
2. Fetches `GET /admin/api/search?q=...&type=...`
3. Displays up to 10 results
4. Click result → adds to `selected` array
5. `onChange({ ids: [...], type: "stories" | "items" })` syncs to block data

### EmbedBlockConfig

```
┌──────────────────────────────┐
│  Embed / HTML                │
│  ┌────────────────────────┐  │
│  │                        │  │
│  │   Paste embed code     │  │  ← Textarea
│  │   or HTML here         │  │
│  │                        │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
```

Content is sanitized on render (server-side) to prevent XSS.

---

## Block Renderers (Public Site)

### Server Component: `BlockRenderer`

File: `src/components/blocks/BlockRenderer.tsx`

Renders blocks on the public-facing page. Receives `blocks: PageBlock[]` and renders each with the appropriate component.

### Client Component: `BlockRendererClient`

File: `src/components/blocks/BlockRendererClient.tsx`

"use client" wrapper used in the live editor's preview pane. Same rendering logic as the server component, but runs client-side for immediate preview updates.

### Rendering Logic

```
BlockRenderer
  └── blocks.map(block → switch(block.type))
       ├── "hero"    → HeroBlock component
       │    └── Full-width image with overlay title/subtitle
       ├── "gallery" → GalleryBlock component
       │    └── Responsive grid of images
       ├── "text"    → TextBlock component
       │    └── Sanitized HTML rendered via dangerouslySetInnerHTML
       ├── "specs"   → SpecsBlock component
       │    └── Key-value table rows
       ├── "tags"    → TagsBlock component
       │    └── Chip display
       ├── "cta"     → CTAButtonBlock component
       │    └── Styled anchor button (primary/secondary variant)
       ├── "cards"   → CardsBlock component
       │    └── Grid of StoryCard/ItemCard components
       └── "embed"   → EmbedBlock component
            └── Sanitized HTML rendered in iframe (sandboxed)
```

---

## Data Flow

### Complete Page Edit Flow

```mermaid
sequenceDiagram
    participant User
    participant LivePageEditor
    participant PageBuilder
    participant localStorage
    participant savePageLive
    participant DB

    User->>LivePageEditor: Open /my-page?edit
    LivePageEditor->>localStorage: Check for saved draft
    alt Draft exists
        localStorage-->>LivePageEditor: Restore title, status, blocks
    else No draft
        LivePageEditor->>LivePageEditor: Use initialPage data from server
    end

    User->>PageBuilder: Add/remove/reorder blocks
    PageBuilder-->>LivePageEditor: onBlocksChange(updatedBlocks)
    LivePageEditor->>LivePageEditor: Update blocks state
    LivePageEditor->>LivePageEditor: Mark isDirty = true

    loop Every 5 seconds
        LivePageEditor->>localStorage: Save { title, status, showInNav, blocks }
    end

    User->>LivePageEditor: Click "Save" or "Publish"
    LivePageEditor->>savePageLive: FormData { title, slug, content, status, showInNav, blocks }
    savePageLive->>savePageLive: auth() + validate with pageSchema
    savePageLive->>DB: UPDATE pages SET ... WHERE id = ?
    savePageLive->>savePageLive: revalidatePath('/')
    savePageLive->>savePageLive: revalidatePath('/' + slug)
    savePageLive-->>LivePageEditor: { success: true, message: "Page saved" }
    LivePageEditor->>localStorage: Clear draft
    LivePageEditor->>LivePageEditor: isDirty = false
    LivePageEditor-->>User: Success toast (auto-dismiss 4s)
```

### Block State Flow

```
User action on PageBuilder:
  ├── Drag block → handleDragEnd → arrayMove(blocks, from, to)
  ├── Add block → addBlock(type) → [...blocks, newBlock]
  ├── Remove block → removeBlock(id) → blocks.filter(b => b.id !== id)
  └── Edit block data → updateBlock(id, partial) → blocks.map(b => ...)
       │
       v
  PageBuilder.onBlocksChange(updatedBlocks)
       │
       v
  LivePageEditor.setBlocks(updatedBlocks)
       │
       ├── Mark isDirty = true
       │
       ├── Sync to localStorage (periodic)
       │
       ├── Serialize to hidden input:
       │    <input name="blocks" value={JSON.stringify(blocks)} />
       │
       └── Pass to preview:
            <BlockRendererClient blocks={blocks} />
```

### Page Creation → Editor Redirect

```
NewPagePage
  ├── User fills: title, slug, status, showInNav
  ├── Clicks "Create & Open Editor"
  ├── useActionState(createPage)
  │    ├── createPage: validate → insert → return { redirectTo }
  │    └── Return: { redirectTo: "/my-page?edit" }
  ├── useEffect watches state.redirectTo
  └── router.push("/my-page?edit")
       ↓
  [slug]/page.tsx (dynamic route)
  ├── Search: has query param "edit"
  ├── searchParams.edit === "true" → render editor
  ├── getPageBySlugForAdmin(slug) → page data
  └── <LivePageEditor initialPage={page} />
```

**Why not `redirect()`?** React 19's `useActionState` catches the `NEXT_REDIRECT` signal thrown by `redirect()` as an error. The workaround is to return a URL string and let the client navigate with `router.push()`.

---

## Creating a New Block Type

To add a new block type, you need to modify files in this order:

### 1. Define the block type (`src/lib/blocks.ts`)

```typescript
// 1. Add to BLOCK_TYPES array
export const BLOCK_TYPES = [
  "hero", "gallery", "text", "specs", "tags", "cta", "cards", "embed",
  "mynewtype",  // ← ADD HERE
] as const;

// 2. Add label and icon
export const BLOCK_TYPE_LABELS: Record<BlockType, string> = {
  // ... existing
  mynewtype: "My New Block",
};
export const BLOCK_TYPE_ICONS: Record<BlockType, string> = {
  // ... existing
  mynewtype: "Star",  // lucide-react icon name
};

// 3. Define data interface
export interface MyNewBlockData {
  field1: string;
  field2: number;
}

// 4. Add to BlockData union
export type BlockData =
  | HeroBlockData
  | /* ... existing ... */
  | MyNewBlockData;  // ← ADD HERE

// 5. Add default data factory
export function getDefaultBlockData(type: BlockType): BlockData {
  switch (type) {
    // ... existing cases ...
    case "mynewtype":
      return { field1: "", field2: 0 } as MyNewBlockData;
  }
}
```

### 2. Create config component (`src/components/admin/BlockConfig/MyNewBlockConfig.tsx`)

```typescript
"use client";
import type { MyNewBlockData } from "@/lib/blocks";

interface Props {
  data: MyNewBlockData;
  onChange: (data: MyNewBlockData) => void;
}

export function MyNewBlockConfig({ data, onChange }: Props) {
  return (
    <div className="space-y-3">
      <div>
        <label className="block text-sm font-medium">Field 1</label>
        <input
          type="text"
          value={data.field1}
          onChange={(e) => onChange({ ...data, field1: e.target.value })}
          className="w-full border rounded px-3 py-1.5 text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium">Field 2</label>
        <input
          type="number"
          value={data.field2}
          onChange={(e) => onChange({ ...data, field2: Number(e.target.value) })}
          className="w-full border rounded px-3 py-1.5 text-sm"
        />
      </div>
    </div>
  );
}
```

### 3. Register in BlockConfigSwitch (`src/components/admin/SortableBlock.tsx`)

```typescript
import { MyNewBlockConfig } from "./BlockConfig/MyNewBlockConfig";

function BlockConfigSwitch({ type, data, onChange }: Props) {
  switch (type) {
    // ... existing cases ...
    case "mynewtype":
      return <MyNewBlockConfig data={data as MyNewBlockData} onChange={onChange} />;
  }
}
```

### 4. Create renderer component (`src/components/blocks/MyNewBlock.tsx`)

```typescript
import type { MyNewBlockData } from "@/lib/blocks";

export function MyNewBlock({ data }: { data: MyNewBlockData }) {
  return (
    <section className="my-8">
      <h2>{data.field1}</h2>
      <p>{data.field2}</p>
    </section>
  );
}
```

### 5. Register in BlockRenderer (`src/components/blocks/BlockRenderer.tsx` and `BlockRendererClient.tsx`)

```typescript
import { MyNewBlock } from "./MyNewBlock";

switch (block.type) {
  // ... existing cases ...
  case "mynewtype":
    return <MyNewBlock data={block.data as MyNewBlockData} />;
}
```

---

## Component Relationships

```
LivePageEditor
  ├── PageBuilder (props: blocks, onBlocksChange)
  │    ├── DndContext
  │    │    └── SortableContext
  │    │         └── SortableBlock × N
  │    │              ├── Drag handle (≡)
  │    │              ├── Expand/collapse (▸/▾)
  │    │              ├── Delete (trash)
  │    │              └── BlockConfigSwitch
  │    │                   ├── HeroBlockConfig
  │    │                   ├── GalleryBlockConfig
  │    │                   ├── TextBlockConfig
  │    │                   ├── SpecsBlockConfig
  │    │                   ├── TagsBlockConfig
  │    │                   ├── CTAButtonBlockConfig
  │    │                   ├── CardsBlockConfig
  │    │                   └── EmbedBlockConfig
  │    └── Add Block button + dropdown
  │
  └── BlockRendererClient (props: blocks)
       └── BlockRenderer (same logic, public + preview)
            ├── HeroBlock
            ├── GalleryBlock
            ├── TextBlock
            ├── SpecsBlock
            ├── TagsBlock
            ├── CTAButtonBlock
            ├── CardsBlock
            └── EmbedBlock
```

---

## Key Design Decisions

1. **Client-side block IDs**: Blocks use `crypto.randomUUID()` for IDs — they don't need server-assigned IDs because blocks are always part of a page and updated as a complete array.

2. **Full array replacement on save**: The entire blocks array is sent on every save (not individual block CRUD). This is simpler and atomic — no partial-update race conditions.

3. **Hidden input serialization**: Blocks JSON is stored in a hidden `<input>` field. This lets standard FormData submission work without custom API calls.

4. **localStorage for draft persistence**: Protects against accidental browser close/navigation. Cleared on successful server save.

5. **No redirect on save**: Unlike other CRUD operations, `savePageLive` doesn't redirect — the user stays on the edit page for continuous editing.

6. **Separate renderers for admin vs public**: `BlockRendererClient` (client, for preview) and `BlockRenderer` (server, for public) avoid hydration mismatches while keeping the same rendering logic.

---

## See Also

- [ADMIN-PANNEL.md](./ADMIN-PANNEL.md) — Full admin panel documentation
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Overall project architecture
- [CONVENTIONS.md](./CONVENTIONS.md) — Coding conventions
