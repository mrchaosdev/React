import { Link } from "react-router-dom";
import { FlaskConical } from "lucide-react";
import { registry } from "@/registry/components";
import { Container } from "@/components/ui/container/Container";
import { ComponentCard } from "@/components/site/ComponentCard";
import { Noise } from "@/components/backgrounds/noise/Noise";
import { GridBackground } from "@/components/backgrounds/grid-background/GridBackground";

const BACKLOG = [
  { name: "Fluid simulation", engine: "WebGL", note: "Navier-Stokes on a half-res target, mouse forces." },
  { name: "ASCII shader", engine: "WebGL", note: "Luminance to glyph atlas, post-process pass." },
  { name: "Audio reactive bars", engine: "Canvas", note: "Web Audio analyser, mic permission gated." },
  { name: "Dome gallery", engine: "Three", note: "Curved image wall with drag inertia." },
  { name: "Reaction diffusion", engine: "WebGL", note: "Gray-Scott, ping-pong FBOs." },
  { name: "WebGPU particles", engine: "WebGPU", note: "Compute pass, one million points, fallback to canvas." },
];

export default function LabPage() {
  const experimental = registry.filter(
    (entry) => entry.meta.status === "experimental" || entry.meta.status === "lab",
  );

  return (
    <div className="relative isolate">
      <GridBackground size={72} />
      <Noise opacity={0.05} />

      <Container className="relative py-12 sm:py-16">
        <header className="mb-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1 font-mono text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">
            <FlaskConical className="size-3.5" />
            Lab
          </span>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">
            Things that are not production ready
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[var(--muted)]">
            Experiments live here until they earn a status of stable. Heavy,
            unfinished, or fun but expensive — kept out of the main gallery on
            purpose.
          </p>
        </header>

        {experimental.length ? (
          <div className="mb-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {experimental.map((entry) => (
              <ComponentCard key={entry.meta.id} entry={entry} />
            ))}
          </div>
        ) : (
          <p className="mb-16 rounded-[var(--radius-md)] border border-dashed border-[var(--border-strong)] px-5 py-8 text-center text-sm text-[var(--muted)]">
            Nothing in the lab right now — everything shipped made it to stable.
          </p>
        )}

        <h2 className="mb-4 font-mono text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">
          Backlog
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BACKLOG.map((item) => (
            <div
              key={item.name}
              className="rounded-[var(--radius-md)] border border-dashed border-[var(--border)] bg-[color-mix(in_oklab,var(--surface)_60%,transparent)] p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-medium">{item.name}</h3>
                <span className="font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase">
                  {item.engine}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
                {item.note}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-10 text-xs text-[var(--muted)]">
          Promotion path: draft → experimental → stable. See the checklist in{" "}
          <Link to="/components" className="text-[var(--primary)] hover:underline">
            any component page
          </Link>
          .
        </p>
      </Container>
    </div>
  );
}
