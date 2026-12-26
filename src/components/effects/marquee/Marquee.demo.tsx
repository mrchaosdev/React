import { Marquee } from "./Marquee";

const ROWS = [
  ["cord", "pool", "balloon", "matches", "planes", "cups"],
  ["clementine", "moon", "staircase", "dominoes", "candles", "marbles"],
];

export default function MarqueeDemo() {
  return (
    <div className="w-full space-y-3">
      {ROWS.map((covers, i) => (
        <Marquee key={covers[0]} direction={i ? "right" : "left"} speed={i ? 38 : 30} gap={12} fade={false}>
          {covers.map((name) => (
            <img key={name} src={`${import.meta.env.BASE_URL}images/covers/${name}.webp`} alt="" className="size-36 max-w-none rounded-xl sm:size-44" />
          ))}
        </Marquee>
      ))}
    </div>
  );
}
