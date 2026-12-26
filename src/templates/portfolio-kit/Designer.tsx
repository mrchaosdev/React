import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Mail, T, useKit } from "./kit";
import { Prices, Separations, WorkIndex } from "./more/DesignerMore";

const base = import.meta.env.BASE_URL;
type Piece = { src: string; name: string; what: string; text: string; x: number; y: number; tilt: number; wide?: boolean };

const PIECES: Piece[] = [
  { src: "prints/lido.svg", name: "Lido", what: "Poster for a swimming club", text: "Everyone else swims up and down. The club wanted new members, so I drew the one who goes across.", x: 3, y: 4, tilt: -7 },
  { src: "objects/calendar.webp", name: "Tear-off calendar", what: "Packaging", text: "A desk calendar with a wooden foot. The sheets are glued along the top, so there is no plastic in it.", x: 16, y: 42, tilt: 5 },
  { src: "prints/swallows.svg", name: "Wires", what: "Poster for a concert season", text: "Eight birds on five wires. If you read music you can hum it, and the orchestra did on opening night.", x: 29, y: 1, tilt: 4 },
  { src: "prints/regatta.svg", name: "Sunday Regatta", what: "Poster for a sailing school", text: "The school teaches beginners. One of them had to be in the water.", x: 67, y: 40, tilt: -4 },
  { src: "objects/printer.webp", name: "Seed labels", what: "Packaging", text: "Labels for a seed shop that prints them one at a time. The type is large enough to read with muddy glasses on.", x: 55, y: 5, tilt: -9 },
  { src: "prints/lemons.svg", name: "Lemon Week", what: "Poster for a street market", text: "The market sells forty kinds. I drew two views of one, whole and cut, and let them roll off the edge.", x: 42, y: 44, tilt: -5 },
  { src: "prints/sardines.svg", name: "Fish on Friday", what: "Wrapping paper", text: "Paper for a fish shop on the old port. Unroll enough of it and you find the yellow one.", x: 79, y: 3, tilt: 8 },
  { src: "prints/lanterns.svg", name: "Late Opening", what: "Poster for a museum", text: "The museum stays open until midnight in August. The lights are the only thing on the poster.", x: 81, y: 50, tilt: 6 },
];

function Card({ piece, index, stage, tidy, top, onTop, onOpen }: { piece: Piece; index: number; stage: { w: number; h: number }; tidy: boolean; top: number; onTop: () => void; onOpen: () => void }) {
  const calm = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useMotionValue(piece.tilt);
  const dragged = useRef(false);
  const small = stage.w < 768;
  const size = small ? stage.w * 0.42 : Math.min(stage.w * 0.19, stage.h * 0.52);

  useEffect(() => {
    if (!stage.w) return;
    const columns = small ? 2 : 4;
    const rows = PIECES.length / columns;
    const goal = tidy
      ? { x: (stage.w / columns) * ((index % columns) + 0.5) - size / 2, y: (stage.h / rows) * (Math.floor(index / columns) + 0.5) - size / 2, rotate: 0 }
      : small
        ? { x: stage.w * (index % 2 ? 0.52 : 0.05) + piece.tilt, y: (stage.h / 4.4) * Math.floor(index / 2) + (index % 2) * 34 + 14, rotate: piece.tilt }
        : { x: (stage.w * piece.x) / 100, y: (stage.h * piece.y) / 100, rotate: piece.tilt };
    const how = calm ? { duration: 0 } : { type: "spring" as const, stiffness: 130, damping: 18, delay: index * 0.025 };
    const runs = [animate(x, goal.x, how), animate(y, goal.y, how), animate(rotate, goal.rotate, how)];
    return () => runs.forEach((run) => run.stop());
  }, [calm, index, piece, rotate, size, small, stage, tidy, x, y]);

  return (
    <motion.button
      type="button"
      drag={!small}
      dragMomentum={!calm}
      dragConstraints={{ left: -size * 0.3, top: -size * 0.2, right: stage.w - size * 0.7, bottom: stage.h - size * 0.7 }}
      dragTransition={{ power: 0.18, timeConstant: 180 }}
      whileDrag={{ scale: 1.06 }}
      whileHover={{ scale: 1.03 }}
      style={{ x, y, rotate, width: size, zIndex: top }}
      onPointerDown={() => { dragged.current = false; onTop(); }}
      onDragStart={() => { dragged.current = true; }}
      onClick={() => !dragged.current && onOpen()}
      aria-label={`${piece.name}, ${piece.what.toLowerCase()}. Open`}
      className="absolute top-0 left-0 block shadow-[0_2px_3px_rgb(0_0_0/.25),0_18px_30px_-10px_rgb(0_0_0/.4)] outline-offset-4 focus-visible:outline-4 md:cursor-grab md:active:cursor-grabbing"
    >
      <img src={`${base}images/${piece.src}`} alt="" draggable={false} className="block aspect-square w-full object-cover" />
    </motion.button>
  );
}

export function Designer() {
  const { text, editing } = useKit();
  const board = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const [tidy, setTidy] = useState(false);
  const [order, setOrder] = useState(() => PIECES.map((_, i) => i));
  const [open, setOpen] = useState(0);
  const piece = PIECES[open];

  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setStage({ w: entry.contentRect.width, h: entry.contentRect.height }));
    watch.observe(board.current!);
    return () => watch.disconnect();
  }, []);

  return (
    <div className="font-[Archivo_Narrow,sans-serif]">
      <div className="relative flex flex-col overflow-clip md:h-[calc(100dvh-3.5rem)] md:min-h-[40rem]">
        <div className="z-20 flex flex-wrap items-start justify-between gap-x-10 gap-y-4 px-5 pt-6 sm:px-8">
          <T k="intro" as="p" className="max-w-[46ch] text-xl leading-snug font-semibold" />
          <button type="button" onClick={() => setTidy(!tidy)} className="h-12 bg-[var(--foreground)] px-6 text-lg font-bold text-[var(--background)] transition-transform active:scale-[.97]">{tidy ? "Make a mess" : "Tidy up"}</button>
        </div>
        <T k="name" as="h1" className={cn("pointer-events-none z-0 px-4 [font-family:Big_Shoulders_Display,sans-serif] text-[clamp(5rem,23vw,8rem)] leading-[0.8] md:text-[15.4vw] md:whitespace-nowrap font-black tracking-[-0.02em] uppercase max-md:mt-8 md:absolute md:inset-x-0 md:bottom-4 md:text-center", editing && "z-20")} />
        <div ref={board} className="relative z-10 h-[56rem] md:mb-[9.5vw] md:h-auto md:min-h-0 md:flex-1">
          {PIECES.map((item, i) => (
            <Card key={item.name} piece={item} index={i} stage={stage} tidy={tidy} top={order.indexOf(i) + 1} onTop={() => setOrder((all) => [...all.filter((n) => n !== i), i])} onOpen={() => { setOpen(i); dialog.current?.showModal(); }} />
          ))}
        </div>
      </div>

      <Separations />
      <WorkIndex />
      <Prices />
      <section className="grid gap-12 bg-[var(--accent)] px-5 pt-20 pb-32 text-[var(--on-accent)] sm:px-8 lg:grid-cols-[1.4fr_1fr] lg:pt-28">
        <T k="about" as="p" className="max-w-[24ch] text-[clamp(1.9rem,4vw,3.9rem)] leading-[1.02] font-bold tracking-[-0.01em]" />
        <div className="self-end text-2xl font-semibold">
          <T k="now" as="p" />
          <p className="mt-2 text-[clamp(1.5rem,2.8vw,2.6rem)]"><Mail className="underline decoration-3 underline-offset-8" /></p>
        </div>
      </section>

      <dialog ref={dialog} aria-label={piece.name} onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()} className="m-auto max-h-[92dvh] w-[min(68rem,94vw)] max-w-none overflow-auto bg-white p-0 text-[#111] backdrop:bg-black/70 open:animate-[pk-pop_.28s_cubic-bezier(.2,.8,.2,1)]">
        <div className="grid md:grid-cols-[1.35fr_1fr]">
          <img src={`${base}images/${piece.src}`} alt={piece.name} className="aspect-square w-full object-cover" />
          <div className="flex flex-col justify-between gap-8 p-6 md:p-9">
            <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="grid size-11 place-items-center self-end rounded-full hover:bg-black/10"><X /></button>
            <div>
              <h2 className="font-[Big_Shoulders_Display,sans-serif] text-6xl leading-[0.88] font-black uppercase lg:text-7xl">{piece.name}</h2>
              <p className="mt-3 text-lg font-bold">{piece.what}</p>
              <p className="mt-4 text-xl leading-snug">{piece.text}</p>
              <button type="button" onClick={() => setOpen((open + 1) % PIECES.length)} className="mt-7 h-12 bg-black px-6 text-lg font-bold text-white">Next piece</button>
            </div>
          </div>
        </div>
        <span className="sr-only">{text.name}</span>
      </dialog>
    </div>
  );
}
