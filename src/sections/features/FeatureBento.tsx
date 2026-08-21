import {
  Gauge,
  Layers,
  MousePointer2,
  Palette,
  Wand2,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Spotlight } from "@/components/effects/spotlight/Spotlight";
import { BorderBeam } from "@/components/effects/border-beam/BorderBeam";
import { Marquee } from "@/components/effects/marquee/Marquee";
import { DotGrid } from "@/components/backgrounds/dot-grid/DotGrid";
import { Particles } from "@/components/backgrounds/particles/Particles";
import { Reveal } from "@/components/scroll/reveal/Reveal";
import { Section } from "@/components/ui/section/Section";

const TAGS = [
  "glow-border",
  "spotlight",
  "magnetic",
  "tilt",
  "aurora",
  "particles",
  "scramble",
  "marquee",
];

const CELLS = [
  {
    icon: Layers,
    title: "One effect, one component",
    body: "Every effect lives in its own folder with a demo, metadata and typed props. Nothing is a grab-bag file.",
    className: "sm:col-span-2",
    visual: "marquee",
  },
  {
    icon: Gauge,
    title: "Performance labelled",
    body: "Light, medium or heavy — stated up front, before you ship it.",
    className: "",
    visual: "meter",
  },
  {
    icon: MousePointer2,
    title: "Pointer aware",
    body: "Cursor effects turn themselves off on touch instead of burning battery.",
    className: "",
    visual: "particles",
  },
  {
    icon: Palette,
    title: "Token driven",
    body: "No hardcoded hex. Swap a preset and the whole library follows.",
    className: "",
    visual: "swatches",
  },
  {
    icon: Wand2,
    title: "Composable by design",
    body: "Tilt wraps Spotlight wraps GlowBorder wraps a Card. That is the whole idea.",
    className: "sm:col-span-2",
    visual: "stack",
  },
];

function Visual({ kind }: { kind: string }) {
  if (kind === "marquee") {
    return (
      <div className="mt-6 -mr-6 -mb-6">
        <Marquee speed={26}>
          {TAGS.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 font-mono text-[11px] text-[var(--muted)]"
            >
              {tag}
            </span>
          ))}
        </Marquee>
      </div>
    );
  }

  if (kind === "meter") {
    return (
      <div className="mt-6 space-y-2">
        {[
          { label: "css", value: 22 },
          { label: "motion", value: 55 },
          { label: "canvas", value: 82 },
        ].map((row) => (
          <div key={row.label} className="flex items-center gap-3">
            <span className="w-14 font-mono text-[10px] text-[var(--muted)]">
              {row.label}
            </span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-3)]">
              <span
                className="block h-full rounded-full bg-[linear-gradient(90deg,var(--primary),var(--secondary))]"
                style={{ width: `${row.value}%` }}
              />
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (kind === "particles") {
    return (
      <div className="relative mt-6 h-24 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border)]">
        <Particles count={34} connect />
      </div>
    );
  }

  if (kind === "swatches") {
    return (
      <div className="mt-6 flex gap-2">
        {["--primary", "--secondary", "--accent", "--surface-3"].map((token) => (
          <span
            key={token}
            className="h-10 flex-1 rounded-[var(--radius-sm)] border border-[var(--border)]"
            style={{ background: `var(${token})` }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="relative mt-6 h-24">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="absolute inset-x-0 h-16 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)]"
          style={{
            top: i * 10,
            left: i * 14,
            right: i * 14,
            opacity: 1 - i * 0.25,
          }}
        />
      ))}
    </div>
  );
}

export function FeatureBento() {
  return (
    <Section
      id="features"
      eyebrow="Why it exists"
      title="A library shaped like the way you actually build"
      description="Small pieces with clear props, composed upward into sections and templates."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {CELLS.map((cell, index) => (
          <Reveal key={cell.title} delay={index * 0.06} className={cell.className}>
            <Spotlight className="h-full">
              <div className="relative h-full overflow-hidden p-6">
                {index === 0 ? <BorderBeam duration={8} /> : null}
                {index === 3 ? <DotGrid /> : null}
                <div className="relative">
                  <span
                    className={cn(
                      "inline-grid size-9 place-items-center rounded-[var(--radius-sm)]",
                      "bg-[color-mix(in_oklab,var(--primary)_16%,transparent)] text-[var(--primary)]",
                    )}
                  >
                    <cell.icon className="size-4" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold tracking-tight">
                    {cell.title}
                  </h3>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--muted)]">
                    {cell.body}
                  </p>
                  <Visual kind={cell.visual} />
                </div>
              </div>
            </Spotlight>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

export default FeatureBento;
