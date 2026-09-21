# Chaos UI

Personal library of React components, motion effects, backgrounds, sections and
templates — built from [`CHAOS_UI_FRONTEND_BLUEPRINT.md`](./CHAOS_UI_FRONTEND_BLUEPRINT.md).

One effect is one component. Components compose into sections, sections compose
into templates. No backend, no database — Vite builds a static SPA and Vercel
serves it.

```
npm install
npm run dev      # http://localhost:5173
npm run verify   # typecheck + render smoke test + delivery audit + production build
```

## What is in v0.1

| Layer | Count | Where |
|---|---|---|
| Components | 97 | `src/components/**` |
| Sections | 10 | `src/sections/**` |
| Templates | 4 | `src/templates/**` |
| Playground presets | 20 | `src/registry/playground.ts` |

Categories: primitives, text, effects, backgrounds, cursor, scroll, cards,
buttons, navigation, media, loaders, data. 3D and experimental stay empty on
purpose — until an effect actually needs Three.js, nothing goes there.

## The one rule

Every component lives in its own folder and carries its own demo and metadata:

```
src/components/effects/glow-border/
├── GlowBorder.tsx        # production code, nothing else
├── GlowBorder.demo.tsx   # what the gallery renders
├── GlowBorder.meta.ts    # category, engine, performance, props, notes
├── GlowBorder.html       # optional dependency-free version users can copy
├── GlowBorder.prompt.md  # optional handwritten override for the generated AI prompt
└── index.ts              # generated barrel
```

Add those three files and the component appears everywhere — gallery, search,
category counts, routes, source viewer — with nothing to register by hand. The
registry is built from `import.meta.glob` at `src/registry/components.ts`.
An optional `.prompt.md` replaces the generated AI prompt; an optional `.html`
adds a standalone copy. Neither is advertised as verified until `delivery` in
the meta file records that a human checked it — see [Delivery](#delivery).

```bash
npm run gen:index      # rewrite the index.ts barrels
npm run gen:registry   # rewrite registry.json (shadcn-compatible)
```

## Navigation

The top bar only carries the five top-level areas. Depth lives in a docs
sidebar (`src/components/site/DocsLayout.tsx`), so the tree keeps working as
the library grows:

```
/components          grid + filters      sidebar: 12 category groups, 51 entries
/components/:id      detail page         sidebar stays mounted, keeps its scroll
/sections            grouped overview    sidebar: 10 section families
/sections/:id        preview + source
/playground/:id      live preset         sidebar: 5 effect families, 19 presets
```

The sidebar is built from the registry (`src/registry/navigation.ts`), has its
own filter box, collapsible groups, per-group counts and a status dot on
anything not yet stable. Below `lg` it becomes a drawer. Add a component (or a
playground preset) and it appears in the tree with no navigation file to edit.

`/playground` bare redirects to its first preset — every entry there doubles
as content, so there is no separate overview page to link to (the sidebar
hides the "All …" row for that case).

`/templates` and `/lab` are deliberately left as flat pages rather than forced
into the same sidebar shell. A template's detail page renders standalone,
without site chrome, so it can look like the real landing page it is —
wrapping the overview in a persistent sidebar would not carry across into that
immersive view the way it does for components and sections. Lab is small
enough on purpose (experiments + a backlog list) that a filterable tree would
add navigation weight without anything to navigate between.

## Source viewer

The code shown on a component page is imported from the real file with Vite's
`?raw`, so the preview and the source can never drift apart.

## Delivery

Under the preview, every component page offers three ways out — React, HTML,
Build with AI — each with its own status. The statuses are derived, not
declared:

- **React** walks the real import graph (`src/registry/source-graph.ts`), so
  `Copy package` hands over the component, its CSS, every shared hook and
  utility it reaches, the exact `npm install` line and a usage example.
  `Verified` means the graph closes over every internal import and these are
  the files this repo builds.
- **HTML** is `Verified` only when `delivery.html` in the meta file says a
  human ran it in a browser — desktop, mobile and reduced motion. A `.html`
  file existing earns `In review`, nothing more. `Preview` renders the file in
  a sandboxed iframe with none of this site's CSS, which is how you check one.
  A `.html` inlines its component's stylesheet inside a marked block, and
  `npm run gen:html-css` refills those from the real file — the audit fails on
  drift, so the two copies cannot diverge.
- **Build with AI** is always `Generated` unless `delivery.ai` says otherwise.
  The prompt is built for a chosen target, styling system, output shape and
  dependency policy, and defaults to specification-only; source is attached on
  request.

```bash
npm run audit:delivery   # fails on unresolved imports and stale inlined CSS
npm run gen:html-css     # refill the inlined CSS blocks in every .html
```

18 of 96 components ship a standalone `.html` today — the ones whose visual is
pure CSS. The rest still go through the AI path with an HTML target.

The audit runs inside `npm run verify`, and is what the React `Verified` label
stands on.

## Conventions

**Props.** Effects speak the same language: `speed`, `intensity`, `opacity`,
`color`, `secondaryColor`, `disabled`, `className`. Not `velocity`, not
`animationSpeed`.

**Dependency ladder.** CSS → Motion → Canvas → WebGL, and never a step further
than the effect needs. A gradient does not get to import Three.js.

**Tokens.** No hardcoded colours in components. Everything reads
`var(--primary)`, `var(--surface)`, `var(--radius-md)` from
`src/styles/tokens.css`, so the eight theme presets and light mode work without
touching a single component.

**Performance.** Every entry is labelled `light` / `medium` / `heavy` and the
label is shown in the gallery. Canvas components cap DPR at 2, scale their
particle count by viewport, pause when off-screen or when the tab is hidden, and
cancel their RAF on unmount.

**Reduced motion and touch.** Each entry declares `reducedMotion` and a mobile
mode of `full` / `reduced` / `disabled`. Cursor effects render `null` on touch
rather than running an idle loop.

**Scroll containers.** Any component built on Motion's `useScroll` (Parallax,
ScrollRevealText, StickyStack, DnaHelix) accepts an optional `container` ref.
Left unset it tracks the page, which is what every real page needs. A demo
shown inside the gallery's clipped preview box has to scroll internally
instead, so its own `.demo.tsx` creates a ref for that box and passes it in —
without it, `useScroll` silently tracks the window and the effect never
appears to move.

## Layout

```
src/
├── app/          router, providers, shell
├── pages/        one file per route, all lazy
├── components/   the library, grouped by category
├── sections/     full-width blocks built from components
├── templates/    whole pages built from sections
├── registry/     filesystem-driven registries + playground schemas
├── hooks/        useInView, useMediaQuery, useReducedMotion, useTheme, …
├── lib/          cn, animation tokens, colour utils, RAF helpers, highlighter
├── config/       site metadata and navigation
└── styles/       globals, tokens, keyframes, custom utilities
```

## Verification

`npm run smoke` boots Vite in SSR mode and renders every page, every demo, every
section and both templates to a string. It fails on the first crash, which
catches broken imports and bad render paths without a browser.

## Deploy

Vercel, zero config. `vercel.json` rewrites everything to `index.html` so a
direct hit on `/components/aurora` does not 404.

## Stack

React 19 · Vite 7 · TypeScript · Tailwind CSS v4 · Motion · React Router 7 ·
lucide-react. Three runtime dependencies do the animation work; GSAP and
Three.js are deliberately not installed until an effect actually earns them.
