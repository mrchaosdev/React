import { Suspense, lazy, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/cn";
import { TemplatePage } from "../shared/TemplatePage";
import { TideScreen, TodayScreen } from "./Screens";

const TopographicLines = lazy(async () => ({ default: (await import("@/components/backgrounds/topographic-lines/TopographicLines")).TopographicLines }));
const Globe = lazy(async () => ({ default: (await import("@/components/3d/globe/Globe")).Globe }));
const KanbanBoard = lazy(() => import("@/components/data/kanban-board/KanbanBoard.demo"));

const object = (name: string) => `${import.meta.env.BASE_URL}images/objects/${name}.webp`;
const link = "underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current";

type ProjectProps = { title: string; meta: string; className?: string; scene: ReactNode; children: ReactNode };

function Project({ title, meta, className, scene, children }: ProjectProps) {
  return (
    <article className={className}>
      {scene}
      <div className="mt-4 max-w-xl">
        <h3 className="text-2xl leading-tight font-semibold tracking-tight">{title}</h3>
        <p className="mt-2">{children}</p>
        <p className="mt-2 text-[var(--muted)]">{meta}</p>
      </div>
    </article>
  );
}

/** A 4:3 render with live HTML on top. The inner box keeps the picture and the overlay together when the outer one crops. */
function Scene({ name, alt, className, children }: { name: string; alt: string; className?: string; children?: ReactNode }) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div className="@container absolute top-1/2 left-1/2 aspect-[4/3] w-[150%] -translate-1/2 sm:w-full">
        <img src={object(name)} alt={alt} width={1800} height={1350} className="size-full object-cover" />
        {children}
      </div>
    </div>
  );
}

function Experiment({ title, href, className, note, children }: { title: string; href: string; className?: string; note: string; children: ReactNode }) {
  const { ref, inView } = useInView<HTMLDivElement>({ margin: "300px" });
  return (
    <article className="min-w-0">
      <div ref={ref} className={cn("relative overflow-hidden", className)}>
        {inView ? <Suspense fallback={null}>{children}</Suspense> : null}
      </div>
      <h3 className="mt-3 font-semibold"><Link to={href} className={link}>{title}</Link></h3>
      <p className="text-[var(--muted)]">{note}</p>
    </article>
  );
}

/** Four projects shown as objects. Two of them have working screens. */
export function DeveloperPortfolioTemplate() {
  return (
    <TemplatePage
      name="Developer Portfolio"
      fonts={["Familjen+Grotesk:wght@400..700"]}
      className="font-[Familjen_Grotesk,sans-serif] text-lg leading-normal"
      theme={{
        "--background": "#ffffff",
        "--surface": "#eef0f2",
        "--surface-2": "#ffffff",
        "--surface-3": "#dfe3e7",
        "--foreground": "#15181b",
        "--muted": "#5c646c",
        "--border": "rgba(21,24,27,.14)",
        "--border-strong": "rgba(21,24,27,.35)",
        "--primary": "#1c6ea4",
        "--secondary": "#d9480f",
      }}
    >
      <nav aria-label="Robin Ames" className="flex items-center gap-6 px-5 py-5 sm:px-8">
        <span className="mr-auto font-semibold">Robin Ames</span>
        <a href="#work" className={cn(link, "no-underline hover:underline")}>Work</a>
        <a href="#contact" className={cn(link, "no-underline hover:underline")}>Contact</a>
      </nav>

      <header className="grid gap-6 px-5 pt-10 pb-10 sm:px-8 lg:grid-cols-[1.7fr_1fr] lg:items-end lg:gap-16 lg:pt-16">
        <h1 className="text-[clamp(2.6rem,6vw,5.75rem)] leading-[0.98] font-semibold tracking-[-0.035em] text-balance">
          I design and build apps, and small devices to run them on
        </h1>
        <div className="max-w-md lg:pb-2">
          <p>
            I work alone or join a team for a few months. I can take a project from the first drawing to the finished
            code, and I build the hardware myself.
          </p>
          <p className="mt-3">
            I can start in March. <a className={link} href="mailto:robin@example.com">robin@example.com</a>
          </p>
        </div>
      </header>

      <main>
        <section id="work" aria-label="Work" className="space-y-16 px-5 sm:px-8 lg:space-y-24">
          <Project
            title="Tide tables for a ferry crew"
            meta="2025. Design and front end. Svelte, SQLite."
            scene={
              <Scene name="tide" alt="A phone lying on the blue deck of a boat" className="aspect-square sm:aspect-[16/9]">
                <TideScreen />
              </Scene>
            }
          >
            It keeps a year of tides on the phone, so it opens with no signal. Drag across the screen to change the time.
          </Project>

          <div className="grid gap-x-6 gap-y-16 lg:grid-cols-[1fr_1.6fr]">
            <Project
              title="Bus times for a hallway"
              meta="2023. Firmware and case. C, plywood."
              scene={<img src={object("bus")} alt="A small plywood box. Its screen lists the next three buses" loading="lazy" className="aspect-square w-full object-cover object-[38%_50%] lg:aspect-auto lg:h-[42vw]" />}
            >
              A small screen that shows the next three buses from the stop outside. The red button switches to the other side of the road.
            </Project>
            <Project
              title="Label printer for a seed library"
              meta="2025. Case, software and printing. Go."
              scene={<img src={object("printer")} alt="A cream label printer with seed labels for sweet peas, borage and runner beans in front of it" loading="lazy" className="aspect-[4/3] w-full object-cover lg:aspect-auto lg:h-[42vw]" />}
            >
              Volunteers pick a seed and press the orange button. The label says when to sow it and how deep.
            </Project>
          </div>

          <div className="grid gap-x-10 gap-y-16 lg:grid-cols-[1.6fr_1fr]">
            <Project
              title="A calendar that only shows today"
              meta="2022. Design and code. HTML."
              scene={
                <Scene name="calendar" alt="A desk calendar on a wooden stand" className="aspect-square sm:aspect-[4/3]">
                  <TodayScreen />
                </Scene>
              }
            >
              It has one page, and the page changes at midnight. The date above is today’s.
            </Project>
            <div className="lg:pt-2">
              <h2 className="text-2xl font-semibold tracking-tight">Client work</h2>
              <dl className="mt-4">
                {[
                  ["Checkout for four bakeries", "2024. Front end. React, Stripe."],
                  ["Booking system for a climbing wall", "2024. Design and code. Rails."],
                  ["Stock list for a bicycle shop", "2023. Design and code. React, Postgres."],
                  ["Timetable for a night school", "2021. Front end. Vue."],
                ].map(([what, how]) => (
                  <div key={what} className="border-t border-[var(--border)] py-4">
                    <dt>{what}</dt>
                    <dd className="text-[var(--muted)]">{how}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="mt-20 bg-[var(--surface)] px-5 py-14 sm:px-8 lg:mt-28 lg:py-20">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Interface experiments</h2>
          <p className="mt-3 max-w-lg text-[var(--muted)]">These run in the page. Each title opens the component with its code.</p>
          <div className="mt-8 grid gap-x-6 gap-y-10 lg:grid-cols-[1.5fr_1fr]">
            <Experiment title="Kanban Board" href="/components/kanban-board" className="flex h-[26rem] items-center bg-white p-4 sm:p-6" note="Drag a card to another column.">
              <KanbanBoard />
            </Experiment>
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-1">
              <Experiment title="Topographic Lines" href="/components/topographic-lines" className="h-40" note="Move the pointer to bend the lines.">
                <TopographicLines className="size-full" color="#2f8fc4" secondaryColor="#a8e3ff" accentColor="#ffd84d" backgroundColor="#0d2b3d" speed={0.6} />
              </Experiment>
              <Experiment title="Globe" href="/components/globe" className="h-40 bg-[#15181b]" note="Drag to turn it.">
                <Globe className="absolute inset-0" color="#ffb066" />
              </Experiment>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className="bg-[#ff9f4a] px-5 pt-14 pb-28 text-[#1f1206] sm:px-8 lg:pt-20">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Contact</h2>
        <p className="mt-4 max-w-lg">Tell me what you need, when you need it and roughly what you can spend. I answer within two days.</p>
        <a
          href="mailto:robin@example.com"
          className="mt-8 inline-block text-[clamp(1.7rem,6.5vw,6rem)] leading-none font-semibold tracking-[-0.035em] underline decoration-[0.05em] underline-offset-[0.14em] hover:decoration-[0.1em] focus-visible:outline-3 focus-visible:outline-offset-8 focus-visible:outline-current"
        >
          robin@example.com
        </a>
        <p className="mt-12 text-base">Robin and this work are made up. The pictures were made in Blender.</p>
      </footer>
    </TemplatePage>
  );
}

export default DeveloperPortfolioTemplate;
