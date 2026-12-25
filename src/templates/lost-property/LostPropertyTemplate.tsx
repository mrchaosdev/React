import { useMemo, useRef, useState } from "react";
import { useScroll, useTransform } from "motion/react";
import { PointMorph, type PointStage } from "@/components/3d/point-morph/PointMorph";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";
import { TemplatePage } from "../shared/TemplatePage";
import { clockShape } from "./clock";
import { Shelf } from "./Shelf";

const FINDS = [
  { file: "umbrella", tag: "0417", title: "Umbrella", body: "It rained in Porto and was dry by Coimbra. That is how most umbrellas reach us.", turn: 0, scale: 0.98 },
  { file: "camera", tag: "0398", title: "Camera", body: "There are 27 frames left on the roll. We have not looked at the others.", turn: 0, scale: 1.1 },
  { file: "suitcase", tag: "0402", title: "Suitcase", body: "Someone got off without it, then rang from the platform. The line was bad.", turn: 24, scale: 0.9 },
  { file: "television", tag: "0355", title: "Television", body: "It was sitting on a stool in the bar car. Nobody saw it get on.", turn: 20, scale: 0.98 },
  { file: "key", tag: "0421", title: "Key", body: "Two days here, and it opens something. We keep the small things at the front.", turn: 0, scale: 0.92 },
];

/** Scroll distance from one object to the next, in screen heights. */
const GAP = 1.7;
const link = "underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current";

/** A lost property office. One cloud of dots becomes each thing that was handed in. */
export function LostPropertyTemplate() {
  const track = useRef<HTMLDivElement>(null);
  const wide = useMediaQuery("(min-width: 900px)");
  const [picked, setPicked] = useState("0417");
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const progress = useTransform(scrollYProgress, (value) => value * FINDS.length);

  const clock = useMemo(() => clockShape(), []);
  const stages = useMemo<PointStage[]>(
    () => [
      { shape: clock, x: wide ? 0.43 : 0, y: wide ? 0 : 0.4, scale: wide ? 0.86 : 0.86, turn: wide ? -16 : 0 },
      ...FINDS.map((find, i) => ({
        shape: `/points/${find.file}.bin`,
        x: wide ? (i % 2 ? 0.42 : -0.42) : 0,
        y: wide ? 0 : 0.34,
        scale: find.scale,
        turn: find.turn * (i % 2 ? -1 : 1),
      })),
    ],
    [clock, wide],
  );

  return (
    <TemplatePage
      name="Lost Property"
      fonts={["Barlow:wght@400;500", "Barlow+Condensed:wght@500"]}
      scheme="dark"
      className="font-[Barlow,sans-serif] text-[17px] leading-relaxed"
      theme={{
        "--background": "#07211c",
        "--surface": "#0e2f28",
        "--foreground": "#f3ebd6",
        "--muted": "#b3c0b1",
        "--border": "rgba(243,235,214,.2)",
        "--border-strong": "rgba(243,235,214,.5)",
        "--primary": "#ff6b2c",
      }}
    >
      <div ref={track} className="relative" style={{ height: `${(FINDS.length * GAP + 1) * 100}svh` }}>
        <div className="sticky top-0 h-svh">
          <PointMorph
            stages={stages}
            progress={progress}
            color="#f3ebd6"
            accentColor="#ff6b2c"
            size={wide ? 2 : 1.7}
            label="A cloud of dots that forms a station clock, then an umbrella, a camera, a suitcase, a television and a key"
          />
        </div>

        <header className="absolute inset-x-0 top-0 flex h-svh flex-col px-5 pt-5 pb-24 sm:px-10 sm:pt-7 sm:pb-20">
          <nav aria-label="Night Line" className="flex items-baseline gap-6">
            <a href="#shelf" className={cn("mr-auto text-lg font-medium", link)}>Night Line</a>
            <a href="#shelf" className={cn("max-sm:hidden", link)}>The shelf</a>
            <a href="#hours" className={link}>Opening hours</a>
          </nav>
          <h1 className="mt-auto max-w-[11ch] font-[Barlow_Condensed] text-[clamp(3.6rem,10.5vw,11rem)] leading-[0.86] font-medium text-balance">
            You left it on the night train
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4 sm:mt-8">
            <p className="max-w-sm text-lg">We picked it up. It is on a shelf with a number on it, and you can have it back.</p>
            <a href="#shelf" className="bg-[#ff6b2c] px-6 py-3.5 text-lg font-medium text-[#07211c] hover:bg-[#f3ebd6] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#f3ebd6]">
              Look for it
            </a>
          </div>
        </header>

        {FINDS.map((find, i) => (
          <section
            key={find.tag}
            aria-labelledby={`find-${find.tag}`}
            className="absolute inset-x-0 flex h-svh items-end px-5 pb-24 sm:px-10 min-[900px]:items-center min-[900px]:pb-0"
            style={{ top: `${(i + 1) * GAP * 100}svh` }}
          >
            <div className={cn("w-full max-w-md", i % 2 === 0 && "min-[900px]:ml-auto min-[900px]:mr-[6vw]")}>
              <h2 id={`find-${find.tag}`} className="font-[Barlow_Condensed] text-[clamp(3.5rem,8vw,8.5rem)] leading-[0.86] font-medium">{find.title}</h2>
              <p className="mt-4 max-w-sm text-lg sm:mt-6 sm:text-xl">{find.body}</p>
              <a
                href="#shelf"
                onClick={() => setPicked(find.tag)}
                className="mt-5 inline-block border-b-2 border-[#ff6b2c] pb-1 text-lg font-medium hover:text-[#ff6b2c] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current sm:mt-7"
              >
                It is mine, number {find.tag}
              </a>
            </div>
          </section>
        ))}
      </div>

      <main>
        <Shelf picked={picked} onPick={setPicked} />
      </main>
      <footer id="hours" className="grid gap-10 px-5 pt-14 pb-28 sm:px-10 md:grid-cols-[1fr_auto] lg:pt-20">
        <h2 className="max-w-[14ch] font-[Barlow_Condensed] text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.92] font-medium">Under the stairs at platform 4</h2>
        <div className="max-w-sm md:w-96">
          <table className="w-full text-left tabular-nums">
            <caption className="sr-only">Opening hours</caption>
            <tbody>
              {[["Monday to Friday", "06:00 to 22:00"], ["Saturday", "08:00 to 20:00"], ["Sunday", "When the 23:10 gets in"]].map(([day, hours]) => (
                <tr key={day} className="border-b border-[var(--border)]">
                  <th scope="row" className="py-3 font-normal">{day}</th>
                  <td className="py-3 text-right">{hours}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-6 text-[15px] text-[var(--muted)]">
            After 90 days things go to the station raffle. Night Line is a made-up railway.
          </p>
        </div>
      </footer>
    </TemplatePage>
  );
}

export default LostPropertyTemplate;
