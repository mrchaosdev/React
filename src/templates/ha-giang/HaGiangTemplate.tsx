import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { TemplatePage } from "../shared/TemplatePage";
import { cn } from "@/lib/cn";
import { startSound } from "./engineSound";
import { STOPS } from "./places";
import { Plan } from "./Plan";

const World = lazy(() => import("./World").then((module) => ({ default: module.World })));
const LAST = STOPS.length - 1;

/** Height of the road as an SVG line, with x running in kilometres. */
const PROFILE = STOPS.map((stop, i) => ({ x: (i / LAST) * 1000, y: 58 - (stop.metres / 1500) * 50 }));
const LINE = PROFILE.map((point, i) => {
  if (!i) return `M${point.x} ${point.y}`;
  const before = PROFILE[i - 1];
  const mid = (before.x + point.x) / 2;
  return `C${mid} ${before.y} ${mid} ${point.y} ${point.x} ${point.y}`;
}).join("");
const between = (key: "km" | "metres", at: number) => {
  const place = Math.min(LAST - 0.0001, at * LAST);
  const i = Math.floor(place);
  const t = place - i;
  return STOPS[i][key] + (STOPS[i + 1][key] - STOPS[i][key]) * t * t * (3 - 2 * t);
};

export default function HaGiangTemplate() {
  const calm = useReducedMotion() ?? false;
  const track = useRef<HTMLElement>(null);
  const goal = useRef(0);
  const ride = useRef({ at: 0, speed: 0 });
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const km = useRef<HTMLSpanElement>(null);
  const height = useRef<HTMLSpanElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const done = useRef<SVGSVGElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const [auto, setAuto] = useState(false);
  const [sound, setSound] = useState(false);
  const [near, setNear] = useState(0);

  useEffect(() => {
    const read = () => {
      const box = track.current!.getBoundingClientRect();
      goal.current = Math.min(1, Math.max(0, -box.top / (box.height - window.innerHeight)));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    const watch = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting));
    watch.observe(track.current!);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      watch.disconnect();
    };
  }, []);

  // the dials and the captions follow the bike, not the scrollbar
  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      const at = ready ? ride.current.at : goal.current;
      const place = at * LAST;
      for (const [i, panel] of panels.current.entries()) {
        if (!panel) continue;
        const off = place - i;
        const seen = Math.min(1, Math.max(0, 1.55 - Math.abs(off) * 4.4));
        panel.style.opacity = String(seen);
        panel.style.visibility = seen === 0 ? "hidden" : "visible";
        panel.style.translate = calm ? "" : `0 ${off * -50}px`;
      }
      km.current!.textContent = String(Math.round(between("km", at)));
      height.current!.textContent = (Math.round(between("metres", at) / 10) * 10).toLocaleString("en-US");
      clock.current!.textContent = STOPS[Math.round(place)].day;
      done.current!.style.clipPath = `inset(-10px ${(1 - at) * 100}% -10px -10px)`;
      const i = Math.min(LAST - 1, Math.floor(place));
      const t = place - i;
      const ease = t * t * (3 - 2 * t);
      dot.current!.style.left = `${at * 100}%`;
      dot.current!.style.top = `${((PROFILE[i].y + (PROFILE[i + 1].y - PROFILE[i].y) * ease) / 64) * 100}%`;
      setNear(Math.round(place));
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [active, calm, ready]);

  // hands-free: the page scrolls itself until you touch it
  useEffect(() => {
    if (!auto) return;
    let frame = 0;
    let last = performance.now();
    let spare = 0;
    const roll = (now: number) => {
      const box = track.current!.getBoundingClientRect();
      if (box.bottom <= window.innerHeight + 2) {
        setAuto(false);
        return;
      }
      spare += ((now - last) / 1000) * window.innerHeight * 0.19;
      last = now;
      const whole = Math.floor(spare);
      spare -= whole;
      window.scrollBy({ top: whole, behavior: "instant" });
      frame = requestAnimationFrame(roll);
    };
    frame = requestAnimationFrame(roll);
    const stop = () => setAuto(false);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
    };
  }, [auto]);

  useEffect(() => {
    if (sound && active) return startSound(() => ride.current.speed);
  }, [active, sound]);

  const loaded = useCallback(() => setReady(true), []);
  const goTo = (i: number) => {
    setAuto(false);
    const box = track.current!.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + box.top + ((box.height - window.innerHeight) * i) / LAST, behavior: calm ? "instant" : "smooth" });
  };

  return (
    <TemplatePage
      name="Ha Giang Loop"
      fonts={["Dela+Gothic+One", "Be+Vietnam+Pro:wght@400;500;600;700"]}
      scheme="dark"
      className="font-[Be_Vietnam_Pro,sans-serif]"
      theme={{ "--background": "#0e1738", "--foreground": "#fdf3df", "--border": "#fdf3df40" }}
    >
      <section ref={track} aria-label="The ride" className="relative h-[1000vh]">
        <div className="sticky top-0 h-dvh overflow-hidden bg-[linear-gradient(#5d86c4,#ffd2a6_60%,#6fae4e)]">
          <div aria-hidden="true" className={cn("absolute inset-x-0 top-0 bottom-28 transition-opacity duration-1000 sm:bottom-44", ready ? "opacity-100" : "opacity-0")}>
            <Suspense fallback={null}><World active={active} goal={goal} ride={ride} calm={calm} onReady={loaded} /></Suspense>
          </div>

          <header className="absolute inset-x-5 top-5 flex items-start justify-between gap-6 sm:inset-x-8 sm:top-7">
            <p className="font-[Dela_Gothic_One,sans-serif] text-lg leading-none text-[#10204a] mix-blend-normal"><span className="bg-[#fdf3df] box-decoration-clone px-2.5 py-1.5">Bốn Ngày</span></p>
            <div className="flex gap-2 font-semibold">
              <button type="button" aria-pressed={sound} aria-label={sound ? "Turn the engine sound off" : "Turn the engine sound on"} onClick={() => setSound(!sound)} className="grid size-11 place-items-center bg-[#10204a] text-[#fdf3df]">{sound ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}</button>
              <a href="#book" className="grid h-11 place-items-center bg-[#e5321f] px-5 text-white hover:bg-[#c92512]">Book a seat</a>
            </div>
          </header>

          <div ref={(node) => { panels.current[0] = node; }} className="absolute inset-x-5 top-[13%] sm:inset-x-8 lg:top-[14%]">
            <h1 className="font-[Dela_Gothic_One,sans-serif] text-[clamp(2.4rem,6.6vw,7rem)] leading-[1.02] text-[#10204a]">Ride the<br />Hà Giang loop</h1>
            <p className="mt-5 max-w-[24rem] bg-[#fdf3df] p-4 text-base leading-relaxed font-medium text-[#10204a] lg:p-5 lg:text-lg">Four days, 350 km of mountain road and a small group. Bring a licence, or sit behind one of our drivers.</p>
            <button type="button" onClick={() => setAuto(!auto)} className="flex h-13 items-center gap-2.5 bg-[#10204a] pr-6 pl-5 font-semibold text-[#fdf3df] transition-transform active:scale-[.97]">{auto ? <Pause className="size-5 fill-current" /> : <Play className="size-5 fill-current" />}{auto ? "Stop" : "Start riding"}</button>
          </div>

          {STOPS.map((stop, i) => i > 0 && (
            <div key={stop.name} ref={(node) => { panels.current[i] = node; }} style={{ visibility: "hidden" }} className="absolute inset-x-5 top-[13%] max-w-[27rem] sm:left-8 lg:top-[16%]">
              <h2 className="font-[Dela_Gothic_One,sans-serif] text-[clamp(2.4rem,5vw,5rem)] leading-[1.12] whitespace-nowrap text-[#fdf3df]"><span className="bg-[#10204a] box-decoration-clone px-3">{stop.title}</span></h2>
              <p className="bg-[#fdf3df] p-4 text-base leading-relaxed font-medium text-[#10204a] lg:p-5 lg:text-lg">{stop.body}</p>
            </div>
          ))}

          <div className="absolute inset-x-0 bottom-0 bg-[#10204a] px-5 pt-3 pb-16 text-[#fdf3df] sm:px-8 sm:pb-18">
            <div className="flex items-end gap-6 lg:gap-10">
              <p className="w-36 shrink-0 leading-none whitespace-nowrap lg:w-52"><span ref={km} className="font-[Dela_Gothic_One,sans-serif] text-4xl tabular-nums lg:text-6xl">0</span> <span className="font-semibold">km</span></p>
              <div className="relative h-14 min-w-0 flex-1 max-sm:hidden lg:h-16">
                <svg viewBox="0 0 1000 64" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
                  <path d={LINE} fill="none" stroke="#fdf3df" strokeOpacity={0.35} strokeWidth={2} vectorEffect="non-scaling-stroke" />
                </svg>
                <svg ref={done} viewBox="0 0 1000 64" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
                  <path d={LINE} fill="none" stroke="#ff5a3c" strokeWidth={4} vectorEffect="non-scaling-stroke" />
                </svg>
                <span ref={dot} aria-hidden="true" className="absolute size-3.5 -translate-1/2 rounded-full bg-[#ff5a3c] ring-3 ring-[#10204a]" />
              </div>
              <p className="ml-auto shrink-0 text-right text-sm leading-snug font-medium sm:w-40"><span ref={clock} className="block" /><span ref={height}>100</span> m above the sea</p>
            </div>
            <nav aria-label="Stops" className="mt-2 flex justify-between gap-1 max-sm:hidden sm:mr-46 sm:ml-42 lg:mr-50 lg:ml-62">
              {STOPS.map((stop, i) => (
                <span key={stop.name} className={cn("flex w-0", i === 0 ? "justify-start" : i === LAST ? "justify-end" : "justify-center")}>
                  <button type="button" aria-current={near === i ? "step" : undefined} onClick={() => goTo(i)} className={cn("h-9 shrink-0 text-sm font-semibold whitespace-nowrap", near === i ? "text-[#ff8c72]" : "text-[#fdf3df]/80 hover:text-[#fdf3df]")}>{stop.name}</button>
                </span>
              ))}
            </nav>
          </div>
        </div>
      </section>
      <Plan />
    </TemplatePage>
  );
}
