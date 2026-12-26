import { Magnetic } from "./Magnetic";

const LETTERS = [
  ["M", "#e5432d", -7],
  ["A", "#1f7ae0", 5],
  ["G", "#f2b01e", -3],
  ["N", "#1f9d61", 8],
  ["E", "#e5432d", -5],
  ["T", "#7b4bd1", 6],
] as const;

/** Fridge letters. Each one is its own magnet, and they all feel the same pointer. */
export default function MagneticDemo() {
  return (
    <div className="@container w-full max-w-xl">
      <div role="img" aria-label="Magnet" className="flex items-center justify-center rounded-[20px] bg-[linear-gradient(115deg,#f6f7f5,#dfe4e3)] py-[17cqw] text-[18cqw] leading-none font-black select-none">
        {LETTERS.map(([letter, colour, turn], i) => (
          <Magnetic key={i} reach={260} strength={0.6} stiffness={160} damping={12}>
            <span
              aria-hidden
              className="block px-[0.03em]"
              style={{ color: colour, rotate: `${turn}deg`, textShadow: `0 1px 0 color-mix(in oklab, ${colour}, white 45%), 0 3px 0 color-mix(in oklab, ${colour}, black 28%), 0 5px 0 color-mix(in oklab, ${colour}, black 38%), 0 14px 14px rgb(20 30 40 / .32)` }}
            >
              {letter}
            </span>
          </Magnetic>
        ))}
      </div>
    </div>
  );
}
