# Markdown File Viewer — Design

Date: 2026-11-22
Feature: Markdown File Viewer (`/markdown`)

## Purpose

A dedicated, clean in-app Markdown file viewer to read, preview, and organize:
1. **Workspace Markdown files**: Files living in the repository (e.g. `README.md`, `CLAUDE.md`, `FEATURES.md`, `TECH_DECISIONS.md`, and documents under `docs/**/*.md`).
2. **App-managed & uploaded Markdown documents**: User-created or uploaded `.md` documents stored in `data/markdown-docs.json`.

## Scope Decisions

- **Read-only rendering**: The reader view is dedicated to clean, distraction-free reading with full GitHub Flavored Markdown (GFM) support (headings, tables, task lists, code blocks, blockquotes, links).
- **Raw / Rendered toggle**: Quick toggle to view raw markdown text with a single-click copy action.
- **Two-panel layout**: Left sidebar listing all documents grouped by source (Workspace vs. Uploaded) with search/filter, and a main reading pane on the right.
- **Import / Upload**: Simple dialog or drag-and-drop to upload `.md` files or paste Markdown content into the stored library.
- **Light & Dark theme compatibility**: Tailored styling using existing CSS variables (`--color-foreground`, `--color-card`, `--color-muted`, etc.) to look crisp in both modes.

## Data Model

`lib/markdown/types.ts`

```ts
export type MarkdownSource = 'workspace' | 'uploaded'

export type MarkdownDoc = {
  id: string              // Unique ID or sanitized relative path for workspace files
  title: string           // Display name (e.g. "CLAUDE.md" or custom title)
  filename?: string       // Original filename if applicable
  source: MarkdownSource  // 'workspace' or 'uploaded'
  content: string         // Raw markdown text
  sizeBytes: number       // Size of file in bytes
  createdAt: string       // ISO timestamp
  updatedAt: string       // ISO timestamp
}

export type MarkdownDocSummary = Omit<MarkdownDoc, 'content'>

export type CreateMarkdownDocInput = {
  title: string
  filename?: string
  content: string
}
```

Storage for custom uploaded docs: `data/markdown-docs.json`, flat JSON array matching the convention of `data/tracker.json`, `data/tips.json`, etc.

## Backend Architecture

Following the repository's three-layer vertical slice pattern:

- `lib/markdown/types.ts`: TypeScript interfaces.
- `lib/markdown/storage.ts`:
  - `readAll(filePath?)`: Reads `data/markdown-docs.json` (auto-creates `[]` on missing file, throws on invalid JSON).
  - `writeAll(docs, filePath?)`: Writes flat JSON array back to file.
- `lib/markdown/service.ts`:
  - `listDocumentSummaries(filePath?)`: Lists workspace files (sanitized, restricted to `.md`, guarded against path traversal) combined with uploaded docs from storage.
  - `getDocumentById(id, filePath?)`: Fetches full document (including content) either from workspace filesystem or from storage.
  - `createDocument(input, filePath?)`: Generates a `randomUUID()`, calculates byte size, adds timestamps, and saves to storage.
  - `deleteDocument(id, filePath?)`: Deletes a custom doc. Workspace files cannot be deleted (returns false or 400).
- API routes:
  - `GET /api/markdown`: Returns list of `MarkdownDocSummary` items.
  - `POST /api/markdown`: Accepts `{ title, filename, content }` to create a new custom document.
  - `GET /api/markdown/[id]`: Returns single `MarkdownDoc` with content.
  - `DELETE /api/markdown/[id]`: Deletes custom document by ID.

## Frontend Architecture

- Nav Tab in `lib/nav-tabs.ts`: `{ href: '/markdown', label: 'Markdown' }`.
- `app/markdown/page.tsx`:
  - Fetch summaries on load, select the first document or track selected document via state / query param.
- `components/markdown/document-sidebar.tsx`:
  - Filter input by title/filename.
  - Grouped lists: "Workspace Documents" and "Uploaded Documents".
  - "Upload / New" action button.
  - Delete button for custom documents with confirmation.
- `components/markdown/markdown-viewer.tsx`:
  - Header with document title, badge (`Workspace` / `Uploaded`), size, and last updated time.
  - Controls: "Preview" / "Raw" mode toggle, "Copy Raw Content" button.
  - Rendered view: High-fidelity AST-based React markdown renderer (`components/markdown/markdown-renderer.tsx`) that parses and safely renders headings, tables, task lists, code blocks with syntax styling & copy buttons, blockquotes, inline formatting, and links into native React elements styled with Tailwind tokens.
  - Raw view: Monospace pre block.
- `components/markdown/upload-dialog.tsx`:
  - Dialog allowing file upload (drag & drop or file input for `.md` files) or pasting markdown text directly.

## Testing

- `lib/markdown/storage.test.ts`: empty file init, round-trip read/write, malformed JSON check.
- `lib/markdown/service.test.ts`: workspace document listing, path traversal prevention, custom doc CRUD, timestamps & ID generation.
- `app/api/markdown/route.test.ts`: request handling, status codes, input validation.
