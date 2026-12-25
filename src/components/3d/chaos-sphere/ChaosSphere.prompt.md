# Build an AI pulse sphere

Inspect the existing project first, then implement a reusable AI pulse sphere that fits its framework, component conventions, styling system, and design tokens. Do not replace the project's current stack or introduce a second styling system.

## Visual result

- Render a spherical surface made from evenly distributed dots using a Fibonacci lattice.
- Project the sphere in 2D with depth-based dot size, opacity, and colour so it reads as three-dimensional.
- Give it a slow idle rotation and a slight fixed tilt.
- Animate a double heartbeat: one strong contraction followed by a smaller secondary beat.
- Support a one-shot bright ripple that travels from a pacemaker point across the surface.
- Optionally cycle the dot colours across the pulse phase to create an LED skin.
- Draw a subtle ring just outside the sphere that reacts to the heartbeat and ripple.
- Use the host project's colour tokens. Do not hardcode a palette when equivalent tokens exist.

## Public API

Provide equivalents for these options using the target project's conventions:

- `bpm`: number, default `64` — heartbeat rate.
- `amplitude`: number, default `0.06` — pulse depth as a fraction of radius.
- `tone`: `"positive" | "negative" | "neutral"`, default `"neutral"`.
- `impulse`: a changing value that launches exactly one travelling ripple.
- `busy`: boolean — slightly raises resting brightness.
- `points`: number, default `950`.
- `height`: number or valid CSS size, default `320px`.
- `interactive`: boolean, default `true` — enables vertical pointer tilt and horizontal drag rotation with inertia.
- `led`: boolean, default `true` — enables the colour-cycling surface.
- A class/style escape hatch and an optional accessible label.

## Technical constraints

- Use Canvas 2D. Do not add Three.js, WebGL, a physics engine, or an animation dependency.
- Cap device pixel ratio at `2`.
- Reduce the lattice to at most `650` points on screens below `640px`.
- Pause `requestAnimationFrame` when the sphere is off-screen or the document is hidden.
- Resume cleanly without a large delta-time jump.
- Respect `prefers-reduced-motion`: paint one stable frame, disable ambient rotation and travelling ripples, and keep the content visible.
- Handle canvas resizing with `ResizeObserver`.
- Cancel animation frames, disconnect observers, and remove event listeners during cleanup.
- Read computed theme colours outside the per-frame render loop.
- React to the project's light/dark mode and colour-preset changes.
- Keep the Fibonacci lattice and other deterministic geometry stable across renders.
- Do not use random values in the animation.

## Interaction details

- Pointer movement over the canvas should tilt the sphere vertically by a small amount.
- Horizontal drag should rotate it directly and leave a short, decaying inertial spin.
- Use pointer capture so drag remains stable when the pointer leaves the canvas.
- Use `touch-action: none` only on the interactive canvas.

## Accessibility

- Treat the canvas as decorative by default.
- When the consumer supplies a meaningful label, expose the wrapper as an image and keep the internal canvas hidden from assistive technology.
- Do not communicate application state using colour or animation alone; leave state text to the consumer.

## Deliverables

1. The production component or module.
2. A small demo showing resting, thinking, and completed states plus a button that fires a ripple.
3. Any required styles using the project's existing token system.
4. A brief usage example.
5. A short note explaining cleanup, reduced-motion behaviour, and any project-specific decisions.

Return integration-ready code, not pseudocode. Preserve the surrounding application's architecture and naming conventions.
