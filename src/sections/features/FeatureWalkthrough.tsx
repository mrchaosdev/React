import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { DotGrid } from "@/components/backgrounds/dot-grid/DotGrid";
import { Particles } from "@/components/backgrounds/particles/Particles";
import { ImageCompare } from "@/components/media/image-compare/ImageCompare";
import { Container } from "@/components/ui/container/Container";

export type FeatureWalkthroughProps = {
  title?: string;
  steps?: { title: string; body: string; visual: ReactNode }[];
};

const SAMPLE = "grid size-full place-items-center p-6 font-display text-3xl font-bold text-center";

const DEFAULT_STEPS = [
  {
    title: "Pick a folder",
    body: "Each effect is self-contained, so you take one without taking the rest. Move your pointer over the panel to see one working alone.",
    visual: (
      <div className="relative size-full overflow-hidden border border-[var(--border-strong)]">
        <DotGrid spotlight size={18} color="var(--foreground)" />
        <span className="pointer-events-none absolute bottom-3 left-3 font-mono text-sm">backgrounds/dot-grid</span>
      </div>
    ),
  },
  {
    title: "Stack two of them",
    body: "Components nest like any other React element. Here particles drift on top of a dot grid with no glue code.",
    visual: (
      <div className="relative size-full overflow-hidden border border-[var(--border-strong)]">
        <DotGrid color="var(--muted)" fade={false} />
        <Particles count={50} connect />
        <span className="absolute bottom-3 left-3 font-mono text-sm">dot-grid + particles</span>
      </div>
    ),
  },
  {
    title: "Retheme with tokens",
    body: "Colours come from CSS variables, so one change to your tokens restyles everything. Drag the handle to compare two surfaces.",
    visual: (
      <ImageCompare
        className="aspect-auto size-full rounded-none"
        beforeLabel="Surface"
        afterLabel="Primary"
        defaultPosition={30}
        before={<div className={cn(SAMPLE, "bg-[var(--surface-2)]")}>Your UI</div>}
        after={<div className={cn(SAMPLE, "bg-[var(--primary)] text-[var(--on-primary)]")}>Your UI</div>}
      />
    ),
  },
];

/** Text scrolls, the visual stays pinned and follows the step being read. Inline visuals on mobile. */
export function FeatureWalkthrough({
  title = "From folder to screen",
  steps = DEFAULT_STEPS,
}: FeatureWalkthroughProps) {
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let next = 0;
      items.current.forEach((node, index) => {
        if (node && node.getBoundingClientRect().top < window.innerHeight * 0.55) next = index;
      });
      setActive(next);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <section className="w-full py-10 md:py-16">
      <Container>
        <h2 className="max-w-xl font-display text-4xl font-bold tracking-tight text-balance break-words sm:text-5xl">
          {title}
        </h2>
        <div className="mt-10 grid gap-12 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-20">
          <ol>
            {steps.map((step, index) => (
              <li
                key={step.title}
                ref={(node) => {
                  items.current[index] = node;
                }}
                aria-current={active === index ? "step" : undefined}
                className="flex flex-col justify-center border-l-2 border-[var(--border)] py-8 pl-6 transition-colors aria-[current=step]:border-[var(--primary)] md:min-h-[55vh]"
              >
                <h3 className="text-2xl font-semibold tracking-tight break-words">{step.title}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-[var(--muted)]">{step.body}</p>
                <div className="mt-6 h-72 md:hidden">{step.visual}</div>
              </li>
            ))}
          </ol>

          <div className="hidden md:block">
            <div className="sticky top-[20vh] h-[60vh] max-h-[32rem] min-h-72">
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  inert={active !== index}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-[var(--dur-base)] ease-[var(--ease-out)] [&>*]:h-full",
                    active === index ? "opacity-100" : "opacity-0",
                  )}
                >
                  {step.visual}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default FeatureWalkthrough;
