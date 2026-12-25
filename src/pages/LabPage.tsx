import { registry } from "@/registry/components";
import { Container } from "@/components/ui/container/Container";
import { ComponentCard } from "@/components/site/ComponentCard";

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
    <Container className="pt-4 pb-10 lg:pt-6">
      <header className="mb-5">
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          Lab
        </h1>
        <p className="mt-1 max-w-prose text-sm text-[var(--muted)]">
          {experimental.length
            ? "Unfinished or expensive experiments. Expect them to change."
            : "Nothing is experimental right now. These are the ideas waiting to be built."}
        </p>
      </header>

      {experimental.length ? (
        <div className="mb-10 grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3">
          {experimental.map((entry) => (
            <ComponentCard key={entry.meta.id} entry={entry} />
          ))}
        </div>
      ) : null}

      <h2 className="mb-2 font-display text-lg font-semibold">Not built yet</h2>
      <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
        {BACKLOG.map((item) => (
          <li
            key={item.name}
            className="grid gap-x-4 gap-y-0.5 py-3 text-sm sm:grid-cols-[16rem_6rem_minmax(0,1fr)]"
          >
            <h3 className="font-medium">{item.name}</h3>
            <p className="text-[var(--muted)]">{item.engine}</p>
            <p className="max-w-prose text-[var(--muted)]">{item.note}</p>
          </li>
        ))}
      </ul>
    </Container>
  );
}
