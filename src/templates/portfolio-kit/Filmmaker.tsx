import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";
import { Mail, T } from "./kit";

const base = `${import.meta.env.BASE_URL}images/`;
const COUNT = 110;
const FPS = 14;
const frame = (i: number) => `${base}cinema/${String(i).padStart(3, "0")}.webp`;
const code = (i: number) => `00:${String(Math.floor(i / FPS)).padStart(2, "0")}:${String(Math.floor(i % FPS)).padStart(2, "0")}`;
const SHOTS = [
  { at: 0, name: "Outside, night", lens: "24 mm", text: "Wet street. We hold for two seconds before the camera moves, so you read the sign." },
  { at: 26, name: "Under the lights", lens: "24 mm", text: "The bulbs pass overhead. This is where the sound changes from rain to a room." },
  { at: 48, name: "The lobby", lens: "28 mm", text: "Green walls, so the red curtain is the only place to look." },
  { at: 66, name: "Through the curtain", lens: "35 mm", text: "The one cut in the film, hidden in the dark fold." },
  { at: 84, name: "The empty hall", lens: "35 mm", text: "Two hundred seats. We end on a white screen and let you wait." },
];
const FILMS = [
  { id: "night-ferry", title: "Night Ferry", facts: "2026, 121 minutes", text: "The last crossing of the season leaves with one passenger too many. Shot over nineteen nights on a working boat.", grade: "Director" },
  { id: "salt", title: "Salt", facts: "2024, 88 minutes", text: "Two sisters inherit a salt works, a debt and a door nobody will explain.", grade: "Director and editor" },
  { id: "orchard", title: "The Orchard", facts: "2023, 96 minutes", text: "Six pickers, eleven days, one ladder. Filmed in the order it happened.", grade: "Director" },
  { id: "long-way-down", title: "The Long Way Down", facts: "2021, 104 minutes", text: "A caretaker has one night to empty a tower of seven floors.", grade: "Camera" },
];
const GRADES = [
  { name: "As shot", css: "none" },
  { name: "Cold morning", css: "saturate(.7) hue-rotate(-14deg) brightness(1.08) contrast(.94)" },
  { name: "Old stock", css: "sepia(.42) contrast(.88) brightness(1.06) saturate(1.15)" },
  { name: "Day for night", css: "brightness(.5) saturate(.55) hue-rotate(188deg) contrast(1.15)" },
  { name: "Hard black and white", css: "grayscale(1) contrast(1.45)" },
];

function Reel() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const head = useRef<HTMLSpanElement>(null);
  const at = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [shot, setShot] = useState(0);
  const show = useRef<() => void>(() => {});

  useEffect(() => {
    const images = Array.from({ length: COUNT }, (_, i) => {
      const image = new Image();
      image.src = frame(i);
      image.onload = () => Math.abs(i - at.current) < 2 && show.current();
      return image;
    });
    show.current = () => {
      const node = canvas.current;
      if (!node) return;
      const i = Math.floor(at.current);
      const image = images[i]?.naturalWidth ? images[i] : images.slice(0, i + 1).reverse().find((item) => item.naturalWidth);
      if (image) {
        node.width = image.naturalWidth;
        node.height = image.naturalHeight;
        node.getContext("2d")!.drawImage(image, 0, 0);
      }
      time.current!.textContent = code(at.current);
      head.current!.style.left = `${(at.current / (COUNT - 1)) * 100}%`;
      strip.current!.setAttribute("aria-valuenow", String(i));
      setShot(SHOTS.filter((item) => item.at <= i).length - 1);
    };
    show.current();
    return () => {
      show.current = () => {};
      for (const image of images) image.onload = null;
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const run = (now: number) => {
      at.current += ((now - last) / 1000) * FPS;
      last = now;
      if (at.current >= COUNT - 1) {
        at.current = COUNT - 1;
        setPlaying(false);
      }
      show.current();
      raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const jump = (to: number) => {
    at.current = Math.min(COUNT - 1, Math.max(0, to));
    show.current();
  };
  const scrub = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    jump(((event.clientX - box.left) / box.width) * (COUNT - 1));
  };

  return (
    <div>
      <button type="button" aria-label={playing ? "Pause the film" : "Play the film"} onClick={() => { if (at.current >= COUNT - 1) jump(0); setPlaying(!playing); }} className="group relative block w-full bg-black">
        <canvas ref={canvas} width={1280} height={720} className="block max-h-[66dvh] min-h-60 w-full object-cover" />
        <span className={cn("absolute bottom-5 left-5 grid size-20 place-items-center bg-[var(--accent)] text-[var(--on-accent)] transition-opacity sm:left-8", playing && "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100")}>{playing ? <Pause className="size-8 fill-current" /> : <Play className="size-8 fill-current" />}</span>
      </button>
      <div
        ref={strip}
        role="slider"
        tabIndex={0}
        aria-label="Film position"
        aria-valuemin={0}
        aria-valuemax={COUNT - 1}
        aria-valuenow={0}
        className="relative flex h-16 cursor-ew-resize touch-none overflow-hidden outline-offset-2 focus-visible:outline-2 lg:h-20"
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); setPlaying(false); scrub(event); }}
        onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && scrub(event)}
        onKeyDown={(event) => {
          const by = { ArrowLeft: -1, ArrowRight: 1, PageDown: -FPS, PageUp: FPS }[event.key];
          if (by) { event.preventDefault(); jump(Math.floor(at.current) + by); }
        }}
      >
        {Array.from({ length: 14 }, (_, i) => <img key={i} src={frame(Math.round((i / 13) * (COUNT - 1)))} alt="" draggable={false} className={cn("h-full min-w-0 flex-1 object-cover select-none", i % 2 && "max-md:hidden")} />)}
        <span ref={head} aria-hidden="true" className="absolute inset-y-0 w-1 -translate-x-1/2 bg-[var(--accent)]" />
      </div>
      <ol className="grid sm:grid-cols-5">
        {SHOTS.map((item, i) => (
          <li key={item.name} className="contents">
            <button type="button" aria-current={i === shot || undefined} onClick={() => { setPlaying(false); jump(item.at); }} className={cn("border-t-4 px-5 py-4 text-left transition-colors sm:pr-3 sm:first:pl-8", i === shot ? "border-[var(--accent)]" : "border-transparent opacity-75 hover:opacity-100")}>
              <span className="block text-lg leading-tight font-bold">{item.name}</span>
              <span className="mt-1 block text-sm tabular-nums">{code(item.at)}, {item.lens}</span>
              <span className={cn("mt-2 block text-sm leading-relaxed", i !== shot && "max-sm:hidden")}>{item.text}</span>
            </button>
          </li>
        ))}
      </ol>
      <span ref={time} className="sr-only" />
    </div>
  );
}

function Grade() {
  const [grade, setGrade] = useState(2);
  const [split, setSplit] = useState(50);
  const [still, setStill] = useState(2);
  return (
    <section className="px-5 py-20 sm:px-8 lg:py-28">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <T k="grade" as="h2" className="block max-w-[12ch] text-[clamp(2.8rem,7vw,7rem)] leading-[1.04]">Change the light afterwards</T>
        <T k="gradetext" as="p" className="max-w-[38ch] text-lg leading-relaxed">I grade my own films. Drag the line across the picture to see the same frame before and after.</T>
      </div>
      <div className="relative mt-10 touch-pan-y overflow-hidden select-none" onPointerMove={(event) => { if (event.pointerType === "mouse" || event.buttons) { const box = event.currentTarget.getBoundingClientRect(); setSplit(Math.min(100, Math.max(0, ((event.clientX - box.left) / box.width) * 100))); } }}>
        <img src={`${base}films/${FILMS[still].id}.webp`} alt={`${FILMS[still].title}, as shot`} draggable={false} className="aspect-[2/1] w-full object-cover max-md:aspect-[4/3]" />
        <img src={`${base}films/${FILMS[still].id}.webp`} alt="" draggable={false} className="absolute inset-0 size-full object-cover" style={{ filter: GRADES[grade].css, clipPath: `inset(0 0 0 ${split}%)` }} />
        <span aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-white" style={{ left: `${split}%` }} />
      </div>
      <label className="sr-only">Before and after<input type="range" value={split} onChange={(event) => setSplit(Number(event.target.value))} /></label>
      <div className="mt-4 flex flex-wrap justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">{GRADES.map((item, i) => <button key={item.name} type="button" aria-pressed={i === grade} onClick={() => setGrade(i)} className="h-11 px-4 font-semibold ring-1 ring-current/50 ring-inset aria-pressed:bg-[var(--foreground)] aria-pressed:text-[var(--background)]">{item.name}</button>)}</div>
        <div className="flex gap-1.5">{FILMS.map((film, i) => <button key={film.id} type="button" aria-label={film.title} aria-pressed={i === still} onClick={() => setStill(i)} className="outline-offset-2 aria-pressed:outline-2 aria-pressed:outline-current"><img src={`${base}films/${film.id}.webp`} alt="" loading="lazy" className="h-11 w-16 object-cover" /></button>)}</div>
      </div>
    </section>
  );
}

const CREW = [["Camera", "Ada Lindqvist"], ["Sound", "Marek Oduya"], ["Production design", "Fern Castellan"], ["Music", "Paper Round"], ["Edit", "Joon Ibarra"]];
export function Filmmaker() {
  return (
    <div className="font-[Hanken_Grotesk,sans-serif] [&_h1]:font-[Antonio,sans-serif] [&_h1]:font-bold [&_h1]:uppercase [&_h2]:font-[Antonio,sans-serif] [&_h2]:font-bold [&_h2]:uppercase">
      <header className="flex flex-col justify-between gap-6 px-5 pt-7 pb-6 sm:px-8 md:flex-row md:items-end">
        <T k="name" as="h1" className="block text-[clamp(3.6rem,10vw,10rem)] leading-[1.04]" />
        <T k="intro" as="p" className="max-w-[34ch] text-lg leading-snug" />
      </header>
      <Reel />
      <section className="border-t border-[var(--border)] py-20 lg:py-28">
        <T k="films" as="h2" className="block px-5 text-[clamp(2.8rem,7vw,7rem)] leading-[1.04] sm:px-8">Four films</T>
        <div className="mt-12 space-y-16 lg:space-y-0">
          {FILMS.map((film, i) => (
            <article key={film.id} className={cn("grid items-end gap-6 lg:grid-cols-[1.7fr_1fr] lg:gap-0", i % 2 && "lg:grid-cols-[1fr_1.7fr]")}>
              <img src={`${base}films/${film.id}.webp`} alt={`Still from ${film.title}`} loading="lazy" className={cn("aspect-[3/2] w-full object-cover", i % 2 && "lg:order-2")} />
              <div className="px-5 sm:px-8 lg:p-10">
                <h3 className="font-[Antonio,sans-serif] text-5xl leading-[1.04] font-bold uppercase lg:text-7xl"><T k={`film${i}`}>{film.title}</T></h3>
                <T k={`film${i}text`} as="p" className="mt-5 max-w-[36ch] text-lg leading-relaxed">{film.text}</T>
                <p className="mt-4 text-sm font-semibold">{film.grade}. {film.facts}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <Grade />
      <section className="grid gap-12 bg-[var(--accent)] px-5 py-20 text-[var(--on-accent)] sm:px-8 lg:grid-cols-2 lg:py-28">
        <div>
          <T k="crew" as="h2" className="block text-[clamp(2.8rem,6vw,6rem)] leading-[1.04]">The people I call first</T>
          <T k="crewtext" as="p" className="mt-6 max-w-[38ch] text-lg leading-relaxed font-medium">We have made three films together. If you hire me you can have all of them, or I will work with your crew.</T>
        </div>
        <dl className="self-end">{CREW.map(([job, name], i) => <div key={job} className="flex justify-between gap-6 border-t-2 border-current py-4 text-xl lg:text-2xl"><dt>{job}</dt><dd className="font-bold"><T k={`crew${i}`}>{name}</T></dd></div>)}</dl>
      </section>
      <section className="px-5 pt-20 pb-32 sm:px-8 lg:pt-32">
        <T k="next" as="h2" className="block max-w-[16ch] text-[clamp(3rem,9vw,9.5rem)] leading-[1.04]">Got a script nobody has read?</T>
        <p className="mt-8 text-2xl lg:text-4xl"><Mail className="underline decoration-2 underline-offset-8" /></p>
      </section>
    </div>
  );
}
