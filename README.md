# Chaos UI

Personal library of React components, motion effects, backgrounds, sections and
templates — built from [`CHAOS_UI_FRONTEND_BLUEPRINT.md`](./CHAOS_UI_FRONTEND_BLUEPRINT.md).

One effect is one component. Components compose into sections, sections compose
into templates. No backend, no database — Vite builds a static SPA and Vercel
serves it.

```
npm install
npm run dev      # http://localhost:5173
npm run verify   # typecheck + render smoke test + production build
```

## What is in v0.1

| Layer | Count | Where |
|---|---|---|
| Components | 103 | `src/components/**` |
| Sections | 19 | `src/sections/**` |
| Templates | 7 | `src/templates/**` |
| Playground presets | 19 | `src/registry/playground.ts` |

Categories: primitives, text, effects, backgrounds, cursor, scroll, cards,
buttons, navigation, media, loaders, data, 3D. An effect only goes in 3D when it
actually needs Three.js.

## The one rule

Every component lives in its own folder and carries its own demo and metadata:

```
src/components/effects/glow-border/
├── GlowBorder.tsx        # production code, nothing else
├── GlowBorder.demo.tsx   # what the gallery renders
├── GlowBorder.card.tsx   # optional: gallery thumbnail, when the demo does not fit
├── GlowBorder.meta.ts    # category, engine, performance, props, notes
└── index.ts              # generated barrel
```

Add the component, its demo and its meta and the component appears everywhere — gallery, search,
category counts, routes, source viewer — with nothing to register by hand. The
registry is built from `import.meta.glob` at `src/registry/components.ts`.

```bash
npm run gen:index      # rewrite the index.ts barrels
npm run gen:registry   # rewrite registry.json (shadcn-compatible)
```

## Navigation

The top bar only carries the five top-level areas. Depth lives in a docs
sidebar (`src/components/site/DocsLayout.tsx`), so the tree keeps working as
the library grows:

```
/components          grid + filters      sidebar: every category, 103 entries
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
```

In the first three, swap the last word for `test <folder>` to get quick previews. `lens.glb` is
compressed afterwards, which takes it from about 2.5 MB to a fraction of that:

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
