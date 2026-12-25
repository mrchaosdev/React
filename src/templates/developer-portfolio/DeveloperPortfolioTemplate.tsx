import { Suspense, lazy, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/cn";
import { TemplatePage } from "../shared/TemplatePage";
import { photo } from "../shared/photo";

const TopographicLines = lazy(async () => ({ default: (await import("@/components/backgrounds/topographic-lines/TopographicLines")).TopographicLines }));
const MorphSlider = lazy(async () => ({ default: (await import("@/components/media/morph-slider/MorphSlider")).MorphSlider }));
const Globe = lazy(async () => ({ default: (await import("@/components/3d/globe/Globe")).Globe }));
const KanbanBoard = lazy(() => import("@/components/data/kanban-board/KanbanBoard.demo"));

const SLIDES = ["surf-rocks", "coloured-street", "hot-rod"].map((name) => ({ image: photo(name) }));

const OLDER = [
  { year: 2025, what: "Tide tables that load on a ferry", role: "Design, front end", stack: "Svelte, SQLite" },
  { year: 2025, what: "Label printer for a seed library", role: "Everything", stack: "Go, one very old printer" },
  { year: 2024, what: "Checkout for a chain of bakeries", role: "Front end", stack: "React, Stripe" },
  { year: 2023, what: "Bus arrivals on a 2 inch screen", role: "Firmware, casing", stack: "C, plywood" },
  { year: 2022, what: "A calendar that only shows today", role: "Design, code", stack: "HTML" },
];

const link = "underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current";

function Work({ title, href, className, note, children }: { title: string; href: string; className?: string; note: string; children: ReactNode }) {
  const { ref, inView } = useInView<HTMLDivElement>({ margin: "300px" });
  return (
    <article>
      <div ref={ref} className={cn("relative overflow-hidden bg-[var(--surface)]", className)}>
        {inView ? <Suspense fallback={null}>{children}</Suspense> : null}
      </div>
      <div className="mt-3 grid gap-1 sm:grid-cols-[1fr_1.6fr] sm:gap-6">
        <h3 className="font-semibold"><Link to={href} className={link}>{title}</Link></h3>
        <p className="text-[var(--muted)]">{note}</p>
      </div>
    </article>
  );
}

/** A quiet personal site. The work is running code, not screenshots of it. */
export function DeveloperPortfolioTemplate() {
  return (
    <TemplatePage
      name="Developer Portfolio"
      fonts={["Hanken+Grotesk:wght@400..700"]}
      className="font-[Hanken_Grotesk,sans-serif] text-[17px] leading-[1.6]"
      theme={{
        "--background": "#fbfbfa",
        "--surface": "#edeeec",
        "--surface-2": "#ffffff",
        "--surface-3": "#e2e4e1",
        "--foreground": "#1c1d1b",
        "--muted": "#62655f",
        "--border": "rgba(28,29,27,.14)",
        "--border-strong": "rgba(28,29,27,.35)",
        "--primary": "#16624a",
        "--secondary": "#c2562d",
      }}
    >
      <div className="grid lg:grid-cols-[23rem_1fr]">
        <header className="flex flex-col gap-8 px-5 py-7 sm:px-8 lg:sticky lg:top-0 lg:h-svh lg:pb-20">
          <h1 className="font-semibold">Robin Ames</h1>
          <div className="space-y-4">
            <p>
              I build interfaces that have to survive real use: wet hands, old phones, one bar of signal. Mostly on my
              own, sometimes inside a team for a few months.
            </p>
            <p>Before this I repaired bicycles, which is the same job with better smells.</p>
            <p>
              Free from March. Write to <a className={link} href="mailto:robin@example.com">robin@example.com</a>.
            </p>
          </div>
          <nav aria-label="Page" className="flex gap-5 lg:flex-col lg:gap-1">
            <a href="#now" className={cn(link, "w-fit")}>Running here</a>
            <a href="#older" className={cn(link, "w-fit")}>Older work</a>
            <a href="#desk" className={cn(link, "w-fit")}>The office</a>
          </nav>
          <p className="text-[15px] text-[var(--muted)] lg:mt-auto">Robin is made up. The components are real and open from their titles.</p>
        </header>

        <main className="min-w-0 px-5 pb-28 sm:px-8 lg:py-7 lg:pl-0">
          <section id="now" className="space-y-14" aria-label="Running here">
            <Work
              title="Topographic Lines"
              href="/components/topographic-lines"
              className="h-[62svh] min-h-80"
              note="Contours drawn in a shader. Put your pointer on it and the ground gives way a little."
            >
              <TopographicLines className="size-full" color="#1f7a5c" secondaryColor="#8fc9b0" accentColor="#e0a458" backgroundColor="#0c2a20" speed={0.6} />
            </Work>
            <div className="grid gap-x-5 gap-y-14 xl:grid-cols-[1.35fr_1fr]">
              <Work title="Kanban Board" href="/components/kanban-board" className="flex h-96 items-center p-4 sm:p-6" note="Drag a card to another column.">
                <KanbanBoard />
              </Work>
              <Work title="Globe" href="/components/globe" className="h-96 bg-[#181818]" note="Dots on a sphere. Spin it.">
                <Globe className="absolute inset-0" color="#8fe0be" />
              </Work>
            </div>
            <Work title="Morph Slider" href="/components/morph-slider" className="h-[70svh] min-h-80" note="One photograph melts into the next. Drag, or use the buttons.">
              <MorphSlider items={SLIDES} transition="melt" radius={0} showCaptions={false} className="size-full" />
            </Work>
          </section>

          <section id="older" className="mt-20">
            <h2 className="font-semibold">Older work</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[40rem] text-left">
                <thead className="sr-only"><tr><th>Year</th><th>Project</th><th>Role</th><th>Made with</th></tr></thead>
                <tbody>
                  {OLDER.map((item) => (
                    <tr key={item.what} className="border-t border-[var(--border)] align-baseline">
                      <td className="w-20 py-3 text-[var(--muted)] tabular-nums">{item.year}</td>
                      <td className="py-3 pr-6">{item.what}</td>
                      <td className="py-3 pr-6 text-[var(--muted)]">{item.role}</td>
                      <td className="py-3 text-[var(--muted)]">{item.stack}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section id="desk" className="mt-20 grid items-end gap-5 sm:grid-cols-[1.5fr_1fr]">
            <figure>
              <img src={photo("black-dog")} alt="A black dog lying on wooden boards, looking up" loading="lazy" className="w-full" />
              <figcaption className="mt-2 text-[15px] text-[var(--muted)]">Reviews everything before it ships.</figcaption>
            </figure>
            <figure>
              <img src={photo("green-bicycle")} alt="A green bicycle against a weathered wooden wall" loading="lazy" className="aspect-[4/5] w-full object-cover" />
              <figcaption className="mt-2 text-[15px] text-[var(--muted)]">The commute.</figcaption>
            </figure>
          </section>
          <p className="mt-16 text-[15px] text-[var(--muted)]">
            Photos: André Spieker, Alexander Shustov, Angelina Odemchuk, Charles L., Gabe Rodriguez.
          </p>
        </main>
      </div>
    </TemplatePage>
  );
}

export default DeveloperPortfolioTemplate;
