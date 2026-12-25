import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { PER_SIDE, ROWS, takenSeats, viewFrom, type Film } from "./programme";

const PRICE = 9;
const ring = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#ffd9a0]";

export function Booking({ film, show }: { film: Film; show: { day: string; time: string } }) {
  const showing = `${film.id} ${show.day} ${show.time}`;
  const taken = useMemo(() => takenSeats(showing), [showing]);
  const [picked, setPicked] = useState<string[]>([]);
  const [looking, setLooking] = useState("F9");
  const [booked, setBooked] = useState(false);
  const view = viewFrom(ROWS.indexOf(looking[0]), Number(looking.slice(1)));

  const toggle = (seat: string) => {
    setBooked(false);
    setLooking(seat);
    setPicked((now) => (now.includes(seat) ? now.filter((s) => s !== seat) : [...now, seat].slice(-6)));
  };

  const seat = (row: string, n: number) => {
    const id = row + n;
    const gone = taken.has(id);
    const mine = picked.includes(id);
    return (
      <button
        key={id}
        type="button"
        disabled={gone}
        aria-pressed={mine}
        aria-label={`Row ${row}, seat ${n}${gone ? ", taken" : ""}`}
        onClick={() => toggle(id)}
        onPointerEnter={(event) => event.pointerType === "mouse" && setLooking(id)}
        onFocus={() => setLooking(id)}
        className={cn(
          "aspect-[1/1.05] w-full rounded-t-[45%] rounded-b-[15%] transition-colors duration-150",
          ring,
          gone ? "bg-black/35" : mine ? "bg-[#ffd9a0]" : "cursor-pointer bg-[#c5281f] hover:bg-[#ef5a48]",
        )}
      />
    );
  };

  return (
    <section id="book" className="bg-[#430b0c] px-5 py-16 text-[#f6e7d2] sm:px-8 lg:py-24">
      <div className="grid gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_30rem]">
        <div>
          <h2 className="font-[family-name:League_Gothic] text-[clamp(3rem,7vw,6.5rem)] leading-[0.88] uppercase">Pick your seat</h2>
          <p className="mt-3 text-lg">{film.title}, {show.day} at {show.time}</p>
          <div className="mt-10 max-w-4xl">
            <div className="mx-auto h-2 w-3/5 rounded-[50%/100%_100%_0_0] bg-[#fff3df] shadow-[0_14px_50px_12px_rgba(255,225,180,.35)]" />
            <p className="mt-3 mb-8 text-center text-sm">Screen</p>
            <div className="grid gap-[clamp(2px,.55vw,7px)]">
              {ROWS.map((row) => (
                <div key={row} className="grid grid-cols-[1rem_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-[clamp(.4rem,2vw,2rem)]">
                  <span className="text-sm">{row}</span>
                  {[1, PER_SIDE + 1].map((first) => (
                    <div key={first} className="grid grid-cols-9 gap-[clamp(2px,.55vw,7px)]">
                      {Array.from({ length: PER_SIDE }, (_, i) => seat(row, first + i))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <ul className="mt-6 flex gap-6 text-sm">
              {[["bg-[#c5281f]", "Free"], ["bg-[#ffd9a0]", "Yours"], ["bg-black/35", "Taken"]].map(([colour, name]) => (
                <li key={name} className="flex items-center gap-2"><span className={cn("size-3.5 rounded-t-[45%] rounded-b-[15%]", colour)} />{name}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col lg:pt-4">
          <figure>
            {/* a real perspective view: the box is the eye, 10cqw is a metre */}
            <div role="img" aria-label={`The screen as seen from ${looking}`} className="@container aspect-video overflow-hidden bg-[#160304]">
              <div className="grid size-full place-items-center [perspective:80cqw]">
                <div
                  className="size-0 [transform-style:preserve-3d]"
                  style={{ transform: `translateZ(80cqw) rotateX(${view.tilt}rad) rotateY(${view.yaw}rad)` }}
                >
                  <img
                    src={film.still}
                    alt=""
                    className="absolute top-[-26cqw] left-[-46cqw] h-[52cqw] w-[92cqw] max-w-none object-cover shadow-[0_0_30cqw_rgba(255,220,170,.35)]"
                    style={{ transform: `translate3d(${view.across * 10}cqw, ${-view.above * 10}cqw, ${-view.ahead * 10}cqw)` }}
                  />
                </div>
              </div>
            </div>
            <figcaption className="mt-3 flex justify-between text-[15px]">
              <span>The view from {looking}</span>
              <span className="tabular-nums">{view.distance} m away</span>
            </figcaption>
          </figure>
          <div className="mt-10 border-t border-[#f6e7d2]/35 pt-5" aria-live="polite">
            {booked ? (
              <>
                <p className="font-[family-name:League_Gothic] text-5xl leading-none uppercase">See you {show.day}</p>
                <p className="mt-3">
                  {picked.join(", ")} held under your name until 15 minutes before the film. This is a sample page, so
                  nothing was really booked.
                </p>
              </>
            ) : (
              <>
                <p className="flex items-baseline justify-between gap-4">
                  <span>{picked.length ? picked.join(", ") : "No seats yet. Tap one, up to six."}</span>
                  <span className="font-[family-name:League_Gothic] text-5xl leading-none tabular-nums">£{picked.length * PRICE}</span>
                </p>
                <button
                  type="button"
                  disabled={!picked.length}
                  onClick={() => setBooked(true)}
                  className={cn("mt-6 w-full cursor-pointer bg-[#ffd9a0] py-4 text-lg font-semibold text-[#430b0c] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:bg-[#f6e7d2]/20 disabled:text-[#f6e7d2]", ring)}
                >
                  {picked.length > 1 ? `Hold ${picked.length} seats` : "Hold this seat"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
