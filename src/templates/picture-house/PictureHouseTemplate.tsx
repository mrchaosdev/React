import { useRef, useState } from "react";
import { motion, useMotionValue, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { FrameScrub } from "../shared/FrameScrub";
import { TemplatePage } from "../shared/TemplatePage";
import { Booking } from "./Booking";
import { FILMS } from "./programme";

const FRAMES = Array.from({ length: 110 }, (_, i) => `${import.meta.env.BASE_URL}images/cinema/${String(i).padStart(3, "0")}.webp`);
const ring = "focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-current";
const poster = "font-[family-name:League_Gothic] uppercase leading-[0.86]";

function Line({ progress, from, to, children, className }: {
  progress: MotionValue<number>;
  from: number;
  to: number;
  children: string;
  className?: string;
}) {
  // Reach from 0 to 1: Motion runs scroll-linked opacity and filter natively, and a shorter range drifts back at its ends.
  const opacity = useTransform(progress, [0, from, from + 0.03, to - 0.03, to, 1], [0, 0, 1, 1, 0, 0]);
  return (
    <motion.p
      style={{ opacity }}
      className={cn("absolute max-w-[9ch] text-[clamp(3rem,8vw,8.5rem)] text-[#fff1da] [text-shadow:0_2px_30px_rgba(0,0,0,.55)]", poster, className)}
    >
      {children}
    </motion.p>
  );
}

/** Scroll walks you in off the street until the screen is all you can see; the page carries on from there. */
function WalkIn() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const scroll = useScroll({ target: ref, offset: ["start start", "end end"] });
  const outside = useMotionValue(0);
  const scrollYProgress = reduced ? outside : scroll.scrollYProgress;
  const intro = useTransform(scrollYProgress, [0, 0.07, 0.13, 1], [1, 1, 0, 0]);
  const lift = useTransform(scrollYProgress, [0, 0.13, 1], [0, -60, -60]);
  return (
    <div ref={ref} className={cn("relative bg-[#05080f]", !reduced && "h-[620svh]")}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <FrameScrub
          frames={FRAMES}
          progress={scrollYProgress}
          label="A walk from the wet pavement under the Meridian’s sign, through the foyer and down the aisle to the screen"
        />
        <motion.div
          style={{ opacity: intro, y: lift }}
          className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 bg-linear-to-t from-[#05080f] via-[#05080f]/75 to-transparent px-5 pt-32 pb-20 text-[#fff1da] sm:px-8 sm:pb-10"
        >
          <h1 className={cn("text-[clamp(3.25rem,7vw,8rem)]", poster)}>
            New films,<br />Thursday to Sunday
          </h1>
          <p className="max-w-xs text-lg text-pretty lg:pb-2">
            Four films this week at the Meridian on Sample Street. Tickets are £9 for any seat.
          </p>
        </motion.div>
        {reduced ? null : (
          <>
            <Line progress={scrollYProgress} from={0.38} to={0.52} className="bottom-24 left-5 sm:bottom-10 sm:left-8">Popcorn at the bar, £2</Line>
            <Line progress={scrollYProgress} from={0.68} to={0.82} className="top-24 left-5 sm:left-8">Seats for 198</Line>
          </>
        )}
      </div>
    </div>
  );
}

function Programme({ showing, onShowing }: { showing: [number, number]; onShowing: (next: [number, number]) => void }) {
  const [open, setOpen] = useState(0);
  return (
    <section id="programme" className="px-5 pt-10 pb-20 sm:px-8 lg:pb-28">
      <h2 className="text-xl font-semibold">This week</h2>
      <ol className="mt-6 border-b-2 border-[var(--foreground)]">
        {FILMS.map((film, index) => {
          const active = open === index;
          return (
            <li key={film.id} className="border-t-2 border-[var(--foreground)]">
              <h3>
                <button
                  type="button"
                  aria-expanded={active}
                  aria-controls={`film-${film.id}`}
                  onClick={() => setOpen(index)}
                  className={cn("flex w-full cursor-pointer items-end justify-between gap-6 pt-4 pb-2 text-left transition-colors hover:text-[var(--primary)]", ring)}
                >
                  <span className={cn("text-[clamp(3.25rem,11vw,12rem)]", poster, active && "text-[var(--primary)]")}>{film.title}</span>
                  <span className="hidden shrink-0 pb-[1.2vw] text-right leading-snug sm:block">
                    {film.by}<br />{film.minutes} minutes
                  </span>
                </button>
              </h3>
              <div
                id={`film-${film.id}`}
                inert={!active}
                className={cn("grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out)] motion-reduce:transition-none", active ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
              >
                <div className="overflow-hidden">
                  <div className="grid gap-x-10 gap-y-6 pt-3 pb-8 lg:grid-cols-[minmax(0,2.4fr)_minmax(16rem,1fr)]">
                    <img src={film.still} alt={film.alt} width={1440} height={960} loading="lazy" className="aspect-[2/1] w-full object-cover" />
                    <div className="flex flex-col justify-between gap-8">
                      <p className="max-w-md text-xl leading-snug text-pretty">{film.note}</p>
                      <div>
                        <p className="sm:hidden">{film.by}, {film.minutes} minutes</p>
                        <ul className="mt-3 flex flex-wrap gap-2">
                          {film.shows.map((show, i) => {
                            const chosen = showing[0] === index && showing[1] === i;
                            return (
                              <li key={show.day}>
                                <a
                                  href="#book"
                                  aria-current={chosen || undefined}
                                  onClick={() => onShowing([index, i])}
                                  className={cn("block border-2 border-[var(--foreground)] px-4 py-2.5 text-lg font-semibold tabular-nums transition-colors hover:bg-[var(--foreground)] hover:text-[var(--background)]", chosen && "border-[var(--primary)] bg-[var(--primary)] text-white", ring)}
                                >
                                  {show.day} {show.time}
                                </a>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** An independent cinema you walk into by scrolling, with a programme and a working seat plan. */
export function PictureHouseTemplate() {
  const [showing, setShowing] = useState<[number, number]>([0, 0]);
  const film = FILMS[showing[0]];
  const show = film.shows[showing[1]];
  return (
    <TemplatePage
      name="Picture House"
      fonts={["League+Gothic", "Cabin:wght@400..700"]}
      className="scroll-smooth font-[Cabin,sans-serif] text-[17px] leading-relaxed"
      theme={{
        "--background": "#e9e6de",
        "--surface": "#dcd8cd",
        "--foreground": "#1b1210",
        "--muted": "#5d4f49",
        "--border": "rgba(27,18,16,.2)",
        "--border-strong": "rgba(27,18,16,.55)",
        "--primary": "#a81d14",
      }}
    >
      <header className="absolute inset-x-0 top-0 z-10 flex items-center gap-7 px-5 py-5 text-[#fff1da] sm:px-8">
        <a href="#programme" className={cn("mr-auto text-lg font-semibold", ring)}>The Meridian</a>
        <a href="#programme" className={cn("hidden hover:underline sm:block", ring)}>Programme</a>
        <a href="#visit" className={cn("hidden hover:underline sm:block", ring)}>Find us</a>
        <a href="#book" className={cn("bg-[#fff1da] px-4 py-2 font-semibold text-[#1b1210] hover:bg-white", ring)}>Book</a>
      </header>
      <main>
        <WalkIn />
        <Programme showing={showing} onShowing={setShowing} />
        <Booking key={showing.join("-")} film={film} show={show} />
        <section id="visit" className="grid gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr] lg:py-24">
          <p className={cn("max-w-[14ch] text-[clamp(3rem,7.5vw,8rem)]", poster)}>
            Come an hour early and the bar is open
          </p>
          <div className="max-w-md space-y-6 md:pt-3">
            <p>
              Popcorn is £2 and a glass of wine is £4. The bar shuts when the last film starts, and you can take your
              glass in with you.
            </p>
            <p>
              There is a level way in from the side door on Sample Lane, and room for three wheelchairs in row L. Films
              on Sunday are shown with captions.
            </p>
            <address className="not-italic">
              22 Sample Street<br />
              <a href="mailto:hello@example.com" className={cn("underline underline-offset-4", ring)}>hello@example.com</a>
            </address>
          </div>
        </section>
      </main>
      <footer className="border-t-2 border-[var(--foreground)] px-5 pt-5 pb-24 text-sm sm:px-8">
        The Meridian, its films and their makers are made up. The cinema and every still were built in Blender.
      </footer>
    </TemplatePage>
  );
}

export default PictureHouseTemplate;
