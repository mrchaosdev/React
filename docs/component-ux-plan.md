# Component UX Plan

Audit done before writing any code, per request. Two separate problems found
— they need different fixes and should probably be scheduled separately.

Method: booted the dev server, opened every one of the 51 component detail
pages under Playwright (both 1280px and 390px viewports), and separately
screenshotted the `/components` gallery in strips at both sizes so the whole
grid could be eyeballed at once. Automated overflow detection
(`scrollWidth > clientWidth` / `scrollHeight > clientHeight` on the preview
stage) found **zero** issues on detail pages — every demo behaves on its own
page. The problems only show up in the **gallery card thumbnail**, a context
none of the affected demos were written with in mind.

---

## Problem 1 — gallery cards clip content

`ComponentCard.tsx` renders every demo inside a fixed box:

```tsx
<div className="relative grid h-52 place-items-center overflow-hidden ...">
```

208px tall, `overflow-hidden`, content scaled to 90%. That's fine for a demo
that's a single centered element (most of them). It breaks for two different
reasons, and they need different fixes.

### 1a — demo is simply taller/wider than 208px allows

The demo was written assuming the full-size stage on the detail page, and
nothing about it adapts to a small box. Confirmed broken in gallery
screenshots:

| Component | What's visible in the card |
|---|---|
| `button` | Bottom button row (`Small`) sits right at the clipped edge |
| `card` | "Interactive" / "Glass" card text cut off at the bottom |
| `border-beam` | "Two beams" demo text truncated mid-word |
| `spotlight-card` | 3-column demo squeezed sideways, labels truncated ("Compos...", overlapping text) |
| `split-text` | "character" wraps mid-word to a lone "er" on its own line |
| `shimmer-text` | Headline text clipped on both left and right edges, unreadable |
| `sticky-stack` | Only the first stacked card is visible; the other two are silently cut off |

Root cause is the same in every case: the demo's own markup uses fixed
widths / multi-column grids / long headline strings sized for a ~600–900px
stage, and nothing shrinks it for a 208px box.

### 1b — demo depends on the *viewer* scrolling its own internal box

These demos are correct and look good on their detail page, but a static
gallery thumbnail can never trigger their effect, so the card shows almost
nothing:

| Component | What the card shows |
|---|---|
| `parallax` | Just the "scroll inside this panel" pill — all three colour layers sit below the fold |
| `reveal` | Just "scroll down" — the revealed cards are below the fold |
| `scroll-reveal-text` | Just "scroll this box" — the paragraph is below the fold |
| `scroll-progress` | The line-by-line demo text overflows and clips with no scrollbar hint visible at that size |
| `dna-helix` | The two-column (text + helix bar) layout was sized for `h-[70vh]`; squeezed into 208px it reads as a sliver of text next to a thin bar |

`scroll-velocity` is fine — it reacts to the *page's* scroll, not an
internal box, so it's already alive without interaction.

### Fix options (pick one — this is the part worth deciding before coding)

- **A. Bump the card box height** (208px → ~240–260px). Cheap, global, one
  line. Helps 1a a little, does nothing for 1b.
- **B. Give affected demos a responsive-aware layout** — swap fixed
  `max-w-xl` / 3-column grids for something that degrades gracefully at
  small sizes (e.g. `clamp()` text, `flex-wrap`, shorter fallback strings).
  Fixes 1a at the source, but changes what the *detail page* demo looks
  like too, which is a stricter constraint to design under.
- **C. Add an optional fourth file per component**, e.g. `X.card.tsx` — a
  trimmed, self-contained preview used only by `ComponentCard`, loaded
  through a new optional field on the registry entry. Falls back to the
  existing `X.demo.tsx` when absent. This is the only option that actually
  fixes 1b (a card variant can just skip the "scroll to reveal" framing and
  show the interesting state directly), and it matches the project's
  existing "one file, one responsibility" convention. Costs one extra file
  for roughly 10–12 components — not all 51.

My recommendation is **C for the ~12 components in the tables above, A as a
small global bump on top**. B alone can't fix 1b, and a blanket rewrite of
every affected demo risks making the *detail page* worse to make the *card*
better. Not committing to this without a nod — flag if you'd rather do
something else.

---

## Problem 2 — 32 of 51 components have no Playground entry

`npm run` audit (grep against `src/registry/playground.ts`) — 19 have a
preset, 32 don't:

```
background   noise
button       button, card, flip-card, spotlight-card    (card is a primitive; button/flip-card/spotlight-card are effects-adjacent)
cursor       dot-cursor, trail-cursor
data         count-up, sparkline
effects      border-beam, progressive-blur, ripple, shine, spotlight
loader       skeleton
media        image-compare
navigation   animated-tabs, dock
primitive    badge, container, section
scroll       dna-helix, parallax, reveal, scroll-progress, scroll-velocity, sticky-stack
text         rotating-words, scroll-reveal-text, shimmer-text, split-text, typewriter-text
```

(list trimmed to fit the table — full 32 ids are in the checklist below)

### Triage — not all 32 are equally worth a playground

**Good fit (clear numeric/color/select props, "background chuyển màu" kind of
control makes sense here):**
noise, border-beam, progressive-blur, ripple, shine, spotlight, dna-helix,
parallax, reveal, scroll-progress, scroll-velocity, sticky-stack,
rotating-words, scroll-reveal-text, shimmer-text, split-text,
typewriter-text, animated-tabs, dock, count-up, skeleton, flip-card,
spotlight-card, badge, button, card

→ 25 components, straightforward control schemas (numbers, colors, selects,
booleans) — the same pattern already used for the 19 that have one.

**Awkward fit (props are `ReactNode` / arrays, don't reduce to simple
controls without changing the component's API):**
- `sparkline` — `data: number[]` isn't a control kind we have; could still
  expose color/strokeWidth/fill/dot with the data fixed.
- `image-compare` — `before`/`after` are `ReactNode`; could expose
  `defaultPosition`/`color` only, before/after stay hardcoded in the preset.
- `container`, `section` — layout primitives, not really "tunable effects".
  Low value as a playground entry; better served by their existing static
  demo + props table.
- `dot-cursor`, `trail-cursor` — pointer-driven, already have a `contained`
  demo pattern; a playground preset is possible but the "stage" would need
  `contained` forced on, unlike every other entry.

My read: do the 25 "good fit" ones as the main batch, do `sparkline` and
`image-compare` with reduced control sets, skip `container`/`section`
(their props table already covers them adequately), and decide on
`dot-cursor`/`trail-cursor` together since they need the same non-standard
stage handling.

---

## Suggested order

1. Agree on the Problem 1 fix approach (A+C above, or something else).
2. Problem 1, batch A — the global card-height bump (5 minutes, do it
   regardless of what else gets decided).
3. Problem 1, batch C — `X.card.tsx` for the ~12 confirmed-broken
   components.
4. Problem 2 — playground presets for the 25 good-fit components, then the
   2 reduced-control ones.
5. Re-run the same Playwright gallery audit used for this doc to confirm
   nothing is clipped anymore, before calling it done.

## Full 32-id checklist

- [ ] `noise` — playground
- [ ] `button` — playground + card fix
- [ ] `card` — playground + card fix
- [ ] `flip-card` — playground
- [ ] `spotlight-card` — playground + card fix
- [ ] `dot-cursor` — playground (needs contained-stage handling)
- [ ] `trail-cursor` — playground (needs contained-stage handling)
- [ ] `count-up` — playground
- [ ] `sparkline` — playground (reduced controls)
- [ ] `border-beam` — playground + card fix
- [ ] `progressive-blur` — playground
- [ ] `ripple` — playground
- [ ] `shine` — playground
- [ ] `spotlight` — playground
- [ ] `skeleton` — playground
- [ ] `image-compare` — playground (reduced controls)
- [ ] `animated-tabs` — playground
- [ ] `dock` — playground
- [ ] `badge` — playground
- [ ] `container` — skip (see triage)
- [ ] `section` — skip (see triage)
- [ ] `dna-helix` — playground + card fix
- [ ] `parallax` — playground + card fix
- [ ] `reveal` — playground + card fix
- [ ] `scroll-progress` — playground + card fix
- [ ] `scroll-velocity` — playground
- [ ] `sticky-stack` — playground + card fix
- [ ] `rotating-words` — playground
- [ ] `scroll-reveal-text` — playground + card fix
- [ ] `shimmer-text` — playground + card fix
- [ ] `split-text` — playground + card fix
- [ ] `typewriter-text` — playground
