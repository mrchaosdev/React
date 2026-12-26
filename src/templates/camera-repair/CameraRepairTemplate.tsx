import { useState } from "react";
import { ScrollSequence } from "@/components/media/scroll-sequence/ScrollSequence";
import { cn } from "@/lib/cn";
import { TemplatePage } from "../shared/TemplatePage";
import { photo } from "../shared/photo";

const CAMERAS = [
  { id: "compact", label: "35mm compact", base: 65 },
  { id: "rangefinder", label: "Rangefinder", base: 95 },
  { id: "slr", label: "SLR", base: 80 },
  { id: "tlr", label: "Twin lens", base: 110 },
  { id: "digital", label: "Early digital", base: 70 },
];

const FAULTS = [
  { id: "service", label: "Full clean and service", say: "needs a full clean", price: 60, days: 7 },
  { id: "shutter", label: "Shutter sticks or runs slow", say: "has a shutter that sticks", price: 75, days: 6 },
  { id: "seals", label: "Light leaks on the film", say: "leaks light onto the film", price: 25, days: 2 },
  { id: "meter", label: "Light meter is dead", say: "has a dead light meter", price: 45, days: 5 },
  { id: "fungus", label: "Fungus or haze in the lens", say: "has fungus in the lens", price: 55, days: 6 },
];

// Where each part sits in camera-parts.webp, in percent.
const PARTS = [
  { x: 18.5, y: 26, name: "Front shell", note: "Dents are pressed out by hand. We never fill or repaint." },
  { x: 31.5, y: 41, name: "Lens unit", note: "Split, cleaned element by element, then collimated on the bench." },
  { x: 47, y: 43, name: "Chassis", note: "Checked flat to 0.02 mm. A bent chassis is the usual cause of soft corners." },
  { x: 66, y: 24, name: "Rear screen", note: "We keep donor bodies for the panels nobody makes any more." },
  { x: 79.5, y: 50, name: "Battery contact", note: "Old leaks eat the plating. We strip it and plate it again." },
  { x: 45, y: 73, name: "Main board", note: "Dried capacitors get replaced one at a time under the microscope." },
  { x: 49, y: 87, name: "38 screws", note: "Every one goes back in the hole it came out of." },
];

// Rendered by blender/lens.py
const LENS_FRAMES = Array.from({ length: 48 }, (_, i) => `/images/lens/${String(i).padStart(2, "0")}.webp`);
const LENS_NOTES = [
  { at: 0, title: "A fifty, before service", body: "It looks fine. The focus is stiff and the blades are slow." },
  { at: 0.3, title: "Ten pieces come off in order", body: "Each one is marked, so it goes back at the same angle." },
  { at: 0.7, title: "The brass thread is the usual culprit", body: "Forty years of grease sets like glue. We strip it and pack it fresh." },
];

const focus = "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-current";

function Estimate() {
  const [camera, setCamera] = useState(CAMERAS[1]);
  const [faults, setFaults] = useState<string[]>(["service"]);
  const chosen = FAULTS.filter((fault) => faults.includes(fault.id));
  const total = chosen.length ? camera.base + chosen.reduce((sum, fault) => sum + fault.price, 0) : 0;
  const days = chosen.reduce((sum, fault) => sum + fault.days, 0);

  const toggle = (id: string) =>
    setFaults((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  return (
    <section id="estimate" className="px-5 py-20 sm:px-8 lg:py-32">
      <h2 className="text-xl text-[var(--muted)]">Finish the sentence and you have a price</h2>
      <div className="mt-6 text-[clamp(2rem,5.6vw,5.9rem)] leading-[1.16] font-semibold tracking-[-0.045em]">
        My{" "}
        <span className="relative inline-block border-b-[0.07em] border-[var(--primary)] has-focus-visible:outline-3 has-focus-visible:outline-offset-4">
          {camera.label}
          <span aria-hidden className="ml-[0.18em] inline-block size-[0.34em] translate-y-[-0.12em] rotate-45 border-r-[0.08em] border-b-[0.08em] border-[var(--primary)]" />
          <select
            aria-label="Your camera"
            value={camera.id}
            onChange={(event) => setCamera(CAMERAS.find((item) => item.id === event.target.value)!)}
            className="absolute inset-0 size-full cursor-pointer text-lg tracking-normal opacity-0"
          >
            {CAMERAS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </span>{" "}
        {FAULTS.map((fault, index) => (
          <span key={fault.id}>
            <button
              type="button"
              aria-pressed={faults.includes(fault.id)}
              onClick={() => toggle(fault.id)}
              className="inline text-left text-[#6a7378] line-through decoration-[0.04em] transition-colors hover:text-[var(--foreground)] focus-visible:outline-3 focus-visible:outline-offset-4 aria-pressed:text-[var(--primary)] aria-pressed:no-underline"
            >
              {fault.say}
            </button>
            {index < FAULTS.length - 2 ? ", " : index === FAULTS.length - 2 ? " and " : "."}{" "}
          </span>
        ))}
      </div>
      <div className="mt-14 flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
        <p aria-live="polite" className="max-w-[44ch] text-xl leading-snug">
          {chosen.length ? (
            <>
              <b className="font-semibold">That is ${total}</b>, back with you in about {days} working days. ${camera.base} is
              for opening it up, then {chosen.map((fault) => `$${fault.price}`).join(" + ")} for the {chosen.length === 1 ? "repair" : "repairs"}.
            </>
          ) : (
            "Nothing wrong with it? Press any part of the sentence that is true."
          )}
        </p>
        <a href="#visit" className={cn("bg-[var(--primary)] px-8 py-4 text-xl font-medium text-white hover:bg-[#8f1d13]", focus)}>Bring it in</a>
      </div>
    </section>
  );
}

function PartsMap() {
  const [active, setActive] = useState(1);
  return (
    <section id="bench" className="bg-[#23282b] text-white">
      <div className="grid gap-x-10 gap-y-6 px-5 pt-12 pb-8 sm:px-8 md:grid-cols-2 lg:pt-16">
        <h2 className="max-w-lg text-3xl font-semibold tracking-tight text-balance">
          We take the whole thing apart, because that is where the fault is
        </h2>
        <div className="min-h-24 md:max-w-md" aria-live="polite">
          <p className="text-xl font-medium">{PARTS[active].name}</p>
          <p className="mt-1 text-white/75">{PARTS[active].note}</p>
        </div>
      </div>
      <div className="relative">
        <img
          src={photo("camera-parts")}
          alt="A compact camera taken apart, every part laid out in rows on white card"
          width={2000}
          height={1335}
          loading="lazy"
          className="w-full"
        />
        {PARTS.map((part, index) => (
          <button
            key={part.name}
            type="button"
            aria-label={part.name}
            aria-pressed={index === active}
            onClick={() => setActive(index)}
            onPointerEnter={(event) => event.pointerType === "mouse" && setActive(index)}
            className="group absolute grid size-9 -translate-1/2 place-items-center rounded-full focus-visible:outline-3 focus-visible:outline-[var(--primary)] sm:size-14"
            style={{ left: `${part.x}%`, top: `${part.y}%` }}
          >
            <span className="size-4 rounded-full border-2 border-white bg-[var(--primary)] shadow-[0_1px_6px_rgba(0,0,0,.5)] transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] group-aria-pressed:scale-[2.1] sm:size-5" />
          </button>
        ))}
      </div>
    </section>
  );
}

const WEEK: [string, number, number][] = [["Mon", 0, 0], ["Tue", 10, 18], ["Wed", 10, 18], ["Thu", 10, 18], ["Fri", 10, 18], ["Sat", 10, 16], ["Sun", 0, 0]];

/** The week as shutters: tall when the shop is open for longer, a flat line when it is closed. */
function Week() {
  const today = (new Date().getDay() + 6) % 7;
  return (
    <ul aria-label="Opening hours" className="grid max-w-xl grid-cols-7 items-end gap-1.5 text-center text-[15px] leading-tight tabular-nums">
      {WEEK.map(([day, from, to], index) => (
        <li key={day}>
          <span
            className={cn("flex flex-col justify-between py-2", index === today ? "bg-[var(--primary)] text-white" : "bg-[var(--foreground)] text-[var(--background)]")}
            style={to ? { height: `${(to - from) * 1.25}rem` } : { height: 4, padding: 0 }}
          >
            {to ? <><span>{from}:00</span><span>{to}:00</span></> : <span className="sr-only">Closed</span>}
          </span>
          <span className={cn("mt-2 block", index === today && "font-semibold")}>{day}</span>
          <span className="block text-[13px] text-[var(--muted)]">{index === today ? "today" : to ? "\u00a0" : "shut"}</span>
        </li>
      ))}
    </ul>
  );
}

/** A repair shop: photo-led, with a price you get by finishing a sentence and a clickable bench photo. */
export function CameraRepairTemplate() {
  return (
    <TemplatePage
      name="Camera Repair"
      fonts={["Libre+Franklin:wght@400..700"]}
      className="font-[Libre_Franklin,sans-serif] text-[17px] leading-relaxed"
      theme={{
        "--background": "#e8eaea",
        "--surface": "#dde0e0",
        "--foreground": "#15191b",
        "--muted": "#4d565a",
        "--border": "rgba(21,25,27,.16)",
        "--border-strong": "rgba(21,25,27,.45)",
        "--primary": "#b3261a",
      }}
    >
      <header className="relative flex min-h-[min(92svh,60rem)] flex-col overflow-hidden bg-black text-white">
        <img
          src={photo("camera")}
          alt="A Zeiss Ikon film camera resting on piano keys"
          className="absolute inset-0 size-full object-cover object-[52%_50%] sm:object-[72%_50%]"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.78),rgba(0,0,0,.25)_55%,transparent),linear-gradient(180deg,rgba(0,0,0,.7),transparent_22%,transparent_40%,rgba(0,0,0,.65)_72%)] sm:bg-[linear-gradient(90deg,rgba(0,0,0,.78),rgba(0,0,0,.25)_55%,transparent),linear-gradient(180deg,rgba(0,0,0,.7),transparent_22%)]" />
        <nav aria-label="Second Shutter" className="relative flex items-center gap-7 px-5 py-5 text-[15px] sm:px-8">
          <a href="#estimate" className={cn("mr-auto text-lg font-semibold", focus)}>Second Shutter</a>
          <a href="#bench" className={cn("hidden hover:underline sm:block", focus)}>The bench</a>
          <a href="#visit" className={cn("hidden hover:underline sm:block", focus)}>Visit</a>
          <a href="#estimate" className={cn("border border-white px-4 py-2 hover:bg-white hover:text-black", focus)}>Get a price</a>
        </nav>
        <div className="relative mt-auto max-w-xl px-5 pb-20 sm:px-8 sm:pb-16">
          <h1 className="text-[clamp(2.25rem,4vw,3.75rem)] leading-[1.05] font-semibold tracking-tight text-balance">
            We repair old film cameras
          </h1>
          <p className="mt-5 max-w-md text-lg text-white/85">
            Early digital cameras too. Bring yours to the shop or post it, and we will tell you the price before we start.
          </p>
        </div>
      </header>

      <main>
        <Estimate />
        <ScrollSequence
          frames={LENS_FRAMES}
          fit="contain"
          captions={LENS_NOTES}
          poster={1}
          distance={1.8}
          label="A 50 mm lens coming apart into its ten pieces"
        />
        <PartsMap />
        <section id="visit" className="grid md:grid-cols-2">
          <img
            src={photo("photographer")}
            alt="Someone in a dark jumper looking down into a twin lens camera"
            loading="lazy"
            className="size-full max-h-[46rem] object-cover"
          />
          <div className="flex flex-col justify-between gap-12 px-5 py-12 sm:px-8 lg:p-16">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight">Bring it in</h2>
              <p className="mt-4 max-w-md">
                No appointment. If we can fix it while you wait, we will. If it is not worth fixing, we will say so
                and charge nothing for looking.
              </p>
            </div>
            <Week />
            <address className="not-italic">
              14 Sample Street, back door
              <br />
              <a href="mailto:bench@example.com" className={cn("underline underline-offset-4", focus)}>bench@example.com</a>
            </address>
          </div>
        </section>
      </main>
      <footer className="flex flex-wrap justify-between gap-3 border-t border-[var(--border)] px-5 pt-5 pb-24 text-sm text-[var(--muted)] sm:px-8">
        <p>Second Shutter is a made-up shop. Prices are samples.</p>
        <p>Photos: Nicola Perantoni, Vadim Sherbakov, Jennifer Trovato</p>
      </footer>
    </TemplatePage>
  );
}

export default CameraRepairTemplate;
