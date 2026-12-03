# PRETTY — Project Coding Instructions

## 1. Project Identity

- **Application Name**: `PRETTY` (must always be displayed as **PRETTY**).
- **Description**: A standalone, aesthetic pink photo booth web application.
- **Naming Rule**: Never use `"Pretty Moments"` or any alternative application name in new or updated UI, metadata, exports, or documentation.

## 2. Technology Stack & Boundaries

- **Framework**: Next.js 16 App Router (`src/app/`)
- **UI Library**: React 19 + TypeScript (strict mode, path alias `@/*` -> `./src/*`)
- **Styling**: Tailwind CSS v4 (`@import "tailwindcss"`, `@tailwindcss/turbopack`)
- **Camera**: Browser `MediaDevices` API (`getUserMedia`, `enumerateDevices`)
- **Composition & Export**: HTML5 `Canvas` API for client-side rendering and high-resolution image export

**Strict Scope Boundaries**:
- **Client-only standalone architecture**: Do **not** introduce Supabase, authentication, user accounts, databases, cloud storage, or custom backend services.
- Avoid unnecessary third-party dependencies; prefer native browser APIs (`MediaDevices`, `Canvas`, `PointerEvent`, `URL.createObjectURL`) and the existing stack.

## 3. Architecture & Code Organization

- **In-Memory Session State**: Perform all photo capture, filtering, composition, and export on the client. Store captured photos and editing state in browser memory during the session and allow local file downloads.
- **Modular Structure**: Keep components focused, reusable, and reasonably sized. Organize feature code cleanly under `src/`:
  - `src/app/` — App Router pages, layouts, and global styles (`globals.css`)
  - `src/components/` — Modular UI components grouped by domain (`camera/`, `capture/`, `layouts/`, `editor/`, `stickers/`, `preview/`, `ui/`)
  - `src/hooks/` — Reusable hooks (camera stream management, countdown/interval state machine, drag/resize/rotate interactions)
  - `src/lib/` — Pure helpers for canvas composition, filter math, layout geometry, and file downloads
  - `src/types/` — Shared TypeScript interfaces and union types (avoid `any`)
- **Resource Cleanup**: Always stop active `MediaStream` tracks (`track.stop()`), clear timers (`clearTimeout` / `clearInterval` / `cancelAnimationFrame`), remove window/document event listeners, and revoke temporary object URLs (`URL.revokeObjectURL`) on unmount, pause, cancel, retake, or device switch.

## 4. Design System

Maintain a cohesive **aesthetic pink, coquette-inspired** visual identity across every page and state:

- **Color Palette**: Soft blush pink, baby pink, warm cream (`#fff8f8`), and dusty rose (`#d994ad`, `#d58ba5`, `#c77d99`, deep rose-taupe text `#654c55`). Keep the light blush/cream theme consistent regardless of OS dark-mode settings.
- **Typography**: Elegant serif headings (`font-serif`) paired with clean sans-serif body and control text.
- **Surfaces & Controls**: Rounded cards/frames, pill-shaped buttons (`rounded-full`), soft rose-tinted shadows, and subtle pastel gradients/blurs.
- **Decorative Accents**: Tasteful bows, hearts, flowers, and sparkles that frame the experience without obstructing camera previews or interactive controls.
- **Motion & Responsiveness**: Smooth, subtle transitions and responsive layouts across desktop, tablet, and mobile viewports.

## 5. Confirmed Product Features

- **Camera**: Live camera preview and camera device selector.
- **Capture Modes**: Automatic and manual photo capture.
- **Photo Count**: Selectable `2`, `3`, `4`, `5`, `6`, or `8` photos (**default: `4`**).
- **Timing Controls**:
  - Configurable countdown: `3`, `5`, or `10` seconds.
  - Configurable automatic capture interval: `2`, `3`, or `5` seconds.
- **Session Controls**: Live capture progress, pause, resume, and cancel.
- **Retakes**: Individual slot retake and full-session retake.
- **Layouts & Templates**: Multiple photo strip and grid layouts/templates.
- **Photo Editing**: Preset filters, brightness, contrast, saturation adjustments, and cropping.
- **Stickers & Text**:
  - Built-in stickers and emojis.
  - Custom transparent PNG sticker uploads.
  - Interactive draggable, resizable, and rotatable stickers.
  - Custom text overlays and styling.
- **Preview & Export**: Live composition preview and high-resolution local **PNG** and **JPEG** downloads.

> **Critical Automatic Capture Rule**: **Never** display random motivational messages, cute messages, or captions during automatic capture. Only show the countdown, capture progress, and essential session controls.

## 6. Development & Verification Rules

1. **Inspect First**: Always read existing files and understand current state/props before making changes.
2. **Preserve Working Functionality**: Do not break or overwrite working pages, components, or flows unless explicitly requested.
3. **No Scope Creep**: Implement only requested features; do not add unrequested pages, popups, or extras.
4. **Code Quality**: Avoid duplicated logic and oversized components. Maintain semantic HTML, keyboard operability, and accessible labels (`aria-label`) on interactive controls.
5. **Verify Changes**: After significant code changes, run:
   - `npx tsc --noEmit` (TypeScript type check)
   - `npm run lint` (ESLint check)
   Fix any errors or warnings introduced by your modifications before finishing.

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
