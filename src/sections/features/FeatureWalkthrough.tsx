import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";

export type FeatureWalkthroughProps = { steps?: { title: string; body: string }[] };

const STEPS = [
  { title: "Week one. Nothing to see.", body: "The bean arrives in its own pot of soil. Put it on a windowsill, add half a cup of water and leave it alone." },
  { title: "Week two. It is busy downstairs.", body: "Roots first. We send a message to say this is normal, because everyone thinks they have killed it." },
  { title: "Week five. Move it outside.", body: "It wants a stick to climb. There is one in the lid of the box, and a label so you remember what it is." },
  { title: "Week nine. Dinner.", body: "Pick the small ones and more will come. Save one pod, dry it, and you never need us again." },
];

const LEAVES = [[400, 470, -1, 0.5], [404, 420, 1, 0.56], [392, 350, -1, 0.63], [410, 290, 1, 0.7], [396, 230, -1, 0.77]] as const;

function Leaf({ x, y, side, from, grown }: { x: number; y: number; side: number; from: number; grown: MotionValue<number> }) {
  const size = useTransform(grown, [from, from + 0.12], [0, 1]);
  return (
    <g transform={`translate(${x} ${y}) scale(${side} 1)`}>
      <motion.path style={{ scale: size, originX: "0%", originY: "100%", transformBox: "fill-box" }} d="M0 0C14-54 70-78 124-58 112-8 58 22 0 0Z" fill={side > 0 ? "#3f9b46" : "#2f7f3b"} />
    </g>
  );
}
function Root({ d, from, grown }: { d: string; from: number; grown: MotionValue<number> }) {
  const length = useTransform(grown, [from, 0.45], [0.02, 1]);
  const shown = useTransform(grown, [from, from + 0.01], [from ? 0 : 1, 1]);
  return <motion.path d={d} style={{ pathLength: length, opacity: shown }} fill="none" stroke="#f1dfc0" strokeWidth="7" strokeLinecap="round" />;
}
function Pod({ x, y, from, grown }: { x: number; y: number; from: number; grown: MotionValue<number> }) {
  const size = useTransform(grown, [from, from + 0.09], [0, 1]);
  return <motion.path style={{ scale: size, originX: "50%", originY: "0%", transformBox: "fill-box" }} d={`M${x} ${y}c18 6 22 60 6 116-14-4-26-66-6-116Z`} fill="#8fcf3c" />;
}

/** One bean, grown by scrolling. The drawing stays put while the soil, roots and leaves catch up with the text. */
export function FeatureWalkthrough({ steps = STEPS }: FeatureWalkthroughProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: grown } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [at, setAt] = useState(0);
  useMotionValueEvent(grown, "change", (value) => setAt(Math.min(steps.length - 1, Math.floor(value * steps.length))));
  const stem = useTransform(grown, [0.24, 0.84], [0, 1]);

  return (
    <section ref={ref} style={{ height: `${steps.length * 100}svh` }} className="relative font-[Fredoka,sans-serif] text-[#1d2f1f]">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400..700&display=swap" precedence="default" />
      <div className="sticky top-0 h-svh overflow-hidden bg-[#a9dcf5]">
        <div aria-hidden className="absolute top-[36%] right-5 size-16 rounded-full bg-[#ffe066] lg:top-[9%] lg:right-[7%] lg:size-36" />
        <svg viewBox="0 0 800 900" aria-hidden className="absolute bottom-0 left-1/2 aspect-[8/9] h-[72%] max-w-none -translate-x-1/2 overflow-visible lg:left-[68%] lg:h-full">
          <path d="M-3000 548H-900Q-400 520 0 546T800 540 1800 552H3000V1500H-3000Z" fill="#6f4427" />
          <path d="M-3000 548H-900Q-400 520 0 546T800 540 1800 552H3000V580H1800Q800 566 0 574T-900 576H-3000Z" fill="#4e9a3b" />
          <path d="M-3000 760H-900Q-200 730 400 764T1800 750H3000V1500H-3000Z" fill="#553219" />
          {[[90, 660, 26], [640, 690, 34], [250, 820, 30], [560, 830, 20], [-160, 700, 30], [980, 720, 28], [-420, 800, 36]].map(([x, y, r]) => <ellipse key={`${x}`} cx={x} cy={y} rx={r} ry={r * 0.7} fill="#93694a" />)}
          {([["M400 640C396 700 410 760 398 850", 0], ["M400 660C360 690 330 700 290 760", 0.1], ["M401 670C440 700 470 700 512 748", 0.13], ["M399 710C370 740 350 770 340 820", 0.24], ["M402 730C430 750 450 780 456 826", 0.27]] as const).map(([d, from]) => <Root key={d} d={d} from={from} grown={grown} />)}
          <path d="M372 632c0-24 24-34 40-24 18 12 22 34 6 44s-46 6-46-20Z" fill="#c23f55" />
          <motion.path d="M400 614C396 560 408 520 400 470S388 390 398 340 412 260 398 214 404 150 420 128" style={{ pathLength: stem }} fill="none" stroke="#2f7f3b" strokeWidth="11" strokeLinecap="round" />
          {LEAVES.map(([x, y, side, from]) => <Leaf key={y} x={x} y={y} side={side} from={from} grown={grown} />)}
          <Pod x={424} y={300} from={0.84} grown={grown} />
          <Pod x={372} y={250} from={0.88} grown={grown} />
          <Pod x={440} y={180} from={0.91} grown={grown} />
        </svg>
        <ol className="absolute inset-x-5 top-10 sm:left-10 lg:top-1/2 lg:right-auto lg:w-[34rem] lg:-translate-y-[78%]">
          {steps.map((step, index) => (
            <li key={step.title} aria-current={index === at ? "step" : undefined} className="transition-[opacity,translate] duration-300 not-aria-[current=step]:pointer-events-none not-aria-[current=step]:absolute not-aria-[current=step]:inset-x-0 not-aria-[current=step]:top-0 not-aria-[current=step]:translate-y-4 not-aria-[current=step]:opacity-0 motion-reduce:transition-none">
              <h2 className="text-[clamp(2.3rem,5vw,4.6rem)] leading-[1] font-semibold tracking-[-0.025em] text-balance">{step.title}</h2>
              <p className="mt-4 max-w-md text-lg leading-snug sm:text-xl">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default FeatureWalkthrough;
