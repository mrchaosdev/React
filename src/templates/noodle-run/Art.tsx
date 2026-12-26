import { cn } from "@/lib/cn";
import { INK, u, type Place, place } from "./parts";

export const C = { paper: "#ffffff", chili: "#f2452b", broth: "#ffb52e", night: "#2f348f", dusk: "#6f78ee", leaf: "#1fa877", ink: INK };

/** Real photographs, printed in dots. Who took them, and under which licence, is in CREDITS.md next to the files. */
export const print = (name: string) => `${import.meta.env.BASE_URL}images/noodle-run/${name}.webp`;

/** Fills its panel. `at` is the part to keep when the panel is a different shape. */
export function Photo({ name, at = "50% 50%", className, eager }: { name: string; at?: string; className?: string; eager?: boolean }) {
  return <img src={print(name)} alt="" loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} className={cn("absolute inset-0 size-full object-cover", className)} style={{ objectPosition: at }} />;
}

/** A picture cut round with scissors. */
export function Cutout({ name, className, turn = 0, ...at }: Place & { name: string; className?: string; turn?: number }) {
  return <img src={print(name)} alt="" loading="lazy" decoding="async" draggable={false} className={cn("max-w-none", className)} style={{ ...place(at), rotate: `${turn}deg`, filter: `drop-shadow(${u(0.5)} ${u(0.7)} 0 rgb(23 18 46 / .35))` }} />;
}

/** Printed dots, thinning upwards. */
export function Dots({ id, color, w, h, flip }: { id: string; color: string; w: number; h: number; flip?: boolean }) {
  return (
    <g stroke="none">
      <defs>
        <pattern id={`${id}-p`} width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="10" cy="10" r="5.500" fill={color} /></pattern>
        <linearGradient id={`${id}-g`} x1="0" x2="0" y1={flip ? 1 : 0} y2={flip ? 0 : 1}><stop offset=".1" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient>
        <mask id={`${id}-m`}><rect width={w} height={h} fill={`url(#${id}-g)`} /></mask>
      </defs>
      <rect width={w} height={h} fill={`url(#${id}-p)`} mask={`url(#${id}-m)`} />
    </g>
  );
}
