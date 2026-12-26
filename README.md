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
| Components | 117 | `src/components/**` |
| Sections | 19 | `src/sections/**` |
| Templates | 17 | `src/templates/**` |
| Playground presets | 20 | `src/registry/playground.ts` |

Categories: primitives, text, effects, backgrounds, cursor, scroll, cards,
buttons, forms, overlays, navigation, media, loaders, data, 3D. An effect only goes in 3D when it
actually needs Three.js.

## The one rule

Every component lives in its own folder and carries its own demo and metadata:

```
src/components/effects/glow-border/
├── GlowBorder.tsx        # production code, nothing else
├── GlowBorder.demo.tsx   # what the gallery renders
├── GlowBorder.card.tsx   # optional: gallery thumbnail, when the demo does not fit
├── GlowBorder.meta.ts    # category, engine, performance, props, notes
├── GlowBorder.html       # optional dependency-free version users can copy
├── GlowBorder.prompt.md  # optional handwritten override for the generated AI prompt
└── index.ts              # generated barrel
```

Add the component, its demo and its meta and the component appears everywhere — gallery, search,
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
/components          grid + filters      sidebar: every category, 117 entries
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

## Search

One engine (`src/lib/search.ts`) runs the `Ctrl K` or `/` search, the sidebar filter and the boxes on
the overview pages. It ranks by name, tags, category and description, forgives typos, knows synonyms
("carousel" finds sliders) and reads Vietnamese with or without accents. New words go in the two
tables at the top of that file.

## Getting code out

`scripts/pack` works out the files, packages and pictures each item needs and serves them:

```
/r/<id>.json               component, for  npx shadcn@latest add <site>/r/<id>.json
/r/sections/<id>.json      section, same command
/r/project/<kind>/<id>.json   what the "Download project" button zips into a Vite app
```

In dev they are made on request, and `npm run build` writes them all. Installed code carries only the
colours and keyframes it uses, renamed to `--chaos-*` so they cannot clash with the project's own
(`src/lib/portable.ts`). `npm run audit:delivery` packs every item and fails if one is incomplete.

Bookmarks are kept in the browser. `/saved` installs or downloads all of them at once, and its link
shares the list.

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

## Blender scenes

The lens, the film camera and the desk are modelled by Python scripts in
`blender/`, so they can be changed and rendered again without opening a scene
file. They need Blender 5.x on the PATH; a GPU is used when there is one.

```bash
blender -b -P blender/lens.py -- glb frames   # public/models/lens.glb, public/images/lens
blender -b -P blender/turntable.py -- all     # public/images/turntable
blender -b -P blender/room.py -- all          # public/images/room, one image per light
blender -b -P blender/points.py               # public/points, objects as dots
blender -b -P blender/radio.py -- glb         # public/models/radio.glb
blender -b -P blender/panel.py                # public/models/panel.glb, the home page
blender -b -P blender/house.py -- all         # public/images/house, one frame per half hour
blender -b -P blender/house.py -- details     # the three close-ups
blender -b -P blender/films.py -- all         # public/images/films, needed by cinema.py
blender -b -P blender/cinema.py -- all        # public/images/cinema, 110 frames, about half an hour
blender -b -P blender/objects.py -- all       # public/images/objects, AI SaaS and Developer Portfolio
blender -b -P blender/covers.py -- all        # public/images/covers, the 12 record sleeves in Halfspeed
blender -b -P blender/bike.py                 # public/models/bike.glb, Ha Giang Loop
blender -b -P blender/home.py -- glb          # public/models/home.glb and its shadow maps, from portfolio-kit/home.json
blender -b -P blender/home.py -- photos       # public/images/home, the same house in Cycles
blender -b -P blender/card.py -- models       # four card models; use "samples" for the six materials
```

For anything but `points.py` and `panel.py`, swap the last word for `test <folder>` to get quick previews. The GLB files
are compressed afterwards, which takes them to about a fifth of their size:

```bash
npx @gltf-transform/cli optimize public/models/lens.glb public/models/lens.glb \
  --compress meshopt --flatten false --join false --instance false --palette false --simplify false
```

| Component | Uses |
| --- | --- |
| Exploded Model | the GLB, live in Three.js |
| Product Turntable | 48 frames of the film camera |
| Light Mixer | three passes of the desk |
| Point Morph | five objects as 36,000 dots each, in the Lost Property template |
| Scroll Sequence | the lens frames, in the Camera Repair template |
| Picture House template | the cinema walk-in and four film stills |
| Rooftop template | 37 frames of one house, with a clear background |
| Wren Radio template | the radio GLB, live in Three.js |

## Verification

`npm run smoke` boots Vite in SSR mode and renders every page, every demo, every
section and every template to a string. It fails on the first crash, which
catches broken imports and bad render paths without a browser.

## Deploy

Vercel, zero config. `vercel.json` rewrites everything to `index.html` so a
direct hit on `/components/aurora` does not 404.

## Stack

React 19 · Vite 7 · TypeScript · Tailwind CSS v4 · Motion · React Router 7 ·
lucide-react. Three runtime dependencies do the animation work; GSAP and
Three.js are deliberately not installed until an effect actually earns them.
