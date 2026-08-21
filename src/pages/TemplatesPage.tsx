import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { templates } from "@/registry/templates";
import { Container } from "@/components/ui/container/Container";
import { Reveal } from "@/components/scroll/reveal/Reveal";
import { Tilt } from "@/components/effects/tilt/Tilt";

export default function TemplatesPage() {
  return (
    <Container className="py-12 sm:py-16">
      <header className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Templates
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[var(--muted)]">
          Whole pages composed from the sections. Each opens standalone, with its
          own theme preset applied while you are inside it.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        {templates.map((template, index) => (
          <Reveal key={template.id} delay={index * 0.08}>
            <Tilt max={6} glare={false} className="h-full rounded-[var(--radius-lg)]">
              <Link
                to={`/templates/${template.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] transition-colors hover:border-[var(--border-strong)]"
              >
                <div
                  className="relative h-44 opacity-85 transition-opacity duration-300 group-hover:opacity-100"
                  style={{ background: template.accent }}
                >
                  <span className="absolute right-4 bottom-4 grid size-9 place-items-center rounded-full bg-black/25 text-white backdrop-blur-md">
                    <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h2 className="text-lg font-semibold tracking-tight">
                    {template.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    {template.description}
                  </p>

                  <div className="mt-5">
                    <p className="font-mono text-[10px] tracking-[0.2em] text-[var(--muted)] uppercase">
                      Sections
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {template.sections.map((section) => (
                        <span
                          key={section}
                          className="rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-[11px] text-[var(--muted)]"
                        >
                          {section}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[var(--border)] pt-4">
                    <p className="font-mono text-[10px] tracking-[0.2em] text-[var(--muted)] uppercase">
                      Built with
                    </p>
                    <p className="mt-2 text-xs text-[var(--muted)]">
                      {template.stack.join(" · ")}
                    </p>
                  </div>
                </div>
              </Link>
            </Tilt>
          </Reveal>
        ))}
      </div>
    </Container>
  );
}
