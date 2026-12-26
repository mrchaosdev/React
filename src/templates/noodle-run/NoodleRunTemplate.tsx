import { useRef, useState, type FormEvent, type MouseEvent } from "react";
import { Menu, Minus, Plus, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { TemplatePage } from "../shared/TemplatePage";
import { C, Cutout, Dots, Photo, print } from "./Art";
import { BOWLS, HEAT, MAX_KM, arrives, fee, minutes, money } from "./menu";
import { Balloon, Caption, INK, Panel, u } from "./parts";
import { Hungry, Kitchen, Ride, Slurp } from "./Story";
import { CREDITS } from "./credits";
import { useStrip } from "./useStrip";

const LINKS = [["story", "The story"], ["menu", "Menu"], ["range", "How far"], ["questions", "Questions"], ["visit", "Find us"]];
const STOPS = ["cover", "story", "menu", "range", "ride", "questions", "order", "visit"];

const CSS = `
.nr{--u:1svh;height:100svh;overflow:hidden;font-family:Grandstander,sans-serif}
.nr-big{font-weight:900;line-height:.92;letter-spacing:-.01em;paint-order:stroke fill;-webkit-text-stroke-linejoin:round;stroke-linejoin:round}
.nr-card{border:.6svh solid #17122e;outline:1svh solid #fff}
.nr-strip{overflow-x:auto;overflow-y:hidden;touch-action:pan-x;overscroll-behavior:contain;scrollbar-width:none}
.nr-strip::-webkit-scrollbar{display:none}
.nr :is(a,button,input,select):focus-visible{outline:3px solid ${C.chili};outline-offset:3px}
.nr input[type=range]{accent-color:${C.chili};width:100%;height:28px;touch-action:none}
@media (prefers-reduced-motion:no-preference){
.nr-pop{opacity:0;scale:.6;transition:scale .4s cubic-bezier(.34,1.5,.5,1),opacity .12s}
.nr-pop[data-in]{opacity:1;scale:1}
.nr-motor{animation:nr-motor .16s linear infinite alternate}
.nr-shake{animation:nr-motor .09s linear infinite alternate}
.nr-rain{animation:nr-rain .5s linear infinite}
}
@keyframes nr-motor{from{transform:translate(0,0)}to{transform:translate(1px,-2px)}}
@keyframes nr-rain{from{transform:translate(20px,-62px)}to{transform:none}}
`;

const chip = "border-2 border-[#17122e] font-bold transition-colors";
const field = "mt-1 block w-full border-2 border-[#17122e] bg-white px-3 py-2 font-semibold placeholder:text-[#6b6785]";

/** A night noodle kitchen told as a comic you scroll sideways. What you order changes the story. */
export function NoodleRunTemplate() {
  const scroller = useRef<HTMLDivElement>(null);
  const rider = useRef<HTMLDivElement>(null);
  const { active, goTo } = useStrip(scroller, rider, STOPS);
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState(0);
  const [heat, setHeat] = useState(1);
  const [name, setName] = useState("");
  const [km, setKm] = useState(2.5);
  const [count, setCount] = useState(1);
  const [sent, setSent] = useState(false);

  const bowl = BOWLS[pick];
  const tooFar = km > MAX_KM;
  const shown = name.trim().slice(0, 16);
  // The ride is the rest of the story, so the nav says so.
  const here = active === "ride" ? "story" : active;
  const total = bowl.price * count + fee(km);

  const jump = (id: string) => (event: MouseEvent) => {
    event.preventDefault();
    setOpen(false);
    goTo(id);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!tooFar) setSent(true);
  };

  return (
    <TemplatePage
      name="Noodle Run"
      fonts={["Grandstander:wght@500;600;700;900"]}
      theme={{
        "--background": "#ffffff", "--surface": "#ffffff", "--foreground": INK, "--muted": "#57526f",
        "--border": INK, "--border-strong": INK, "--primary": C.chili,
      }}
    >
      <style>{CSS}</style>
      <div className="nr relative flex flex-col text-[max(13px,2.1svh)] font-medium">
        <header className="relative z-30 flex shrink-0 items-center gap-1 border-b-[.5svh] border-[#17122e] bg-white px-4 sm:px-6" style={{ height: u(9) }}>
          <a href="#cover" onClick={jump("cover")} className="nr-big mr-auto text-[max(20px,3.6svh)] whitespace-nowrap text-[#f2452b]">Noodle Run</a>
          <nav aria-label="Noodle Run" className="hidden items-center md:flex">
            {LINKS.map(([id, label]) => (
              <a key={id} href={`#${id}`} onClick={jump(id)} aria-current={here === id ? "true" : undefined}
                className={cn("px-3 py-1.5 text-base font-bold whitespace-nowrap decoration-[3px] underline-offset-[6px] hover:underline lg:px-4", here === id && "underline decoration-[#f2452b]")}>
                {label}
              </a>
            ))}
          </nav>
          <a href="#order" onClick={jump("order")} className="ml-3 bg-[#17122e] px-4 py-2 text-base font-bold whitespace-nowrap text-white hover:bg-[#f2452b]">Order a bowl</a>
          <button type="button" aria-expanded={open} aria-controls="nr-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)} className="-mr-2 grid size-11 place-items-center md:hidden">
            {open ? <X /> : <Menu />}
          </button>
          <span data-progress="" aria-hidden className="absolute inset-x-0 -bottom-[.5svh] h-[.5svh] origin-left scale-x-0 bg-[#f2452b]" />
          {open ? (
            <nav id="nr-menu" aria-label="Pages" className="absolute inset-x-0 top-full mt-[.5svh] grid border-b-4 border-[#17122e] bg-white p-2 md:hidden">
              {LINKS.map(([id, label]) => <a key={id} href={`#${id}`} onClick={jump(id)} className="px-3 py-3 text-xl font-bold">{label}</a>)}
            </nav>
          ) : null}
        </header>

        <div ref={scroller} className="nr-strip relative min-h-0 flex-1">
          <main className="relative flex w-max items-start" style={{ gap: u(2), paddingBlock: u(2), paddingInlineEnd: u(2), height: u(90.5) }}>
            <section id="cover" tabIndex={-1} data-panel="" className="relative shrink-0 overflow-hidden outline-none" style={{ width: `calc(100vw - ${u(5)})`, marginLeft: u(2), height: u(86), background: C.dusk, border: `${u(0.6)} solid ${INK}` }}>
              <Photo name="roofs" at="50% 100%" eager />
              <div className="nr-motor absolute" style={{ right: u(3), bottom: u(6), width: "min(calc(var(--u) * 84), 84vw)" }}>
                <img src={print("scooter")} alt="An old grey moped with a watering can and a parcel tied on the back" width={1128} height={809} className="w-full -rotate-6" style={{ filter: `drop-shadow(${u(0.8)} ${u(1.2)} 0 rgb(23 18 46 / .5))` }} />
              </div>
              <div className="relative" style={{ padding: `clamp(${u(3.5)}, 5vw, ${u(7)}) ${u(4)} ${u(4)}` }}>
                <h1 className="nr-big -rotate-3 text-white" style={{ fontSize: "min(calc(var(--u) * 25), 20.5vw)", WebkitTextStroke: `.1em ${INK}`, filter: `drop-shadow(${u(0.9)} ${u(0.9)} 0 ${C.chili})`, transformOrigin: "0 100%" }}>
                  Noodle<br />Run
                </h1>
                <p className="mt-[1.6svh] w-fit max-w-[36svh] bg-white font-semibold" style={{ padding: `${u(1.2)} ${u(1.8)}`, border: `${u(0.45)} solid ${INK}` }}>
                  Hot noodle soup, brought to your door until four in the morning.
                </p>
                <div className="mt-[1.6svh] flex gap-2 whitespace-nowrap sm:gap-3">
                  <a href="#order" onClick={jump("order")} className="border-[.45svh] border-[#17122e] bg-[#f2452b] px-3 py-2 font-bold text-white hover:bg-[#17122e] sm:px-5 sm:py-2.5 sm:text-lg">Order a bowl</a>
                  <a href="#story" onClick={jump("story")} className="border-[.45svh] border-[#17122e] bg-[#ffb52e] px-3 py-2 font-bold hover:bg-white sm:px-5 sm:py-2.5 sm:text-lg">Read the story</a>
                </div>
              </div>
            </section>

            <Hungry />

            <Panel
              id="menu" w={128} bg={C.broth} label="Menu"
              art={<Dots id="mn" color="#ff9b1f" w={1280} h={860} />}
              photo={<div className="absolute inset-y-0 left-0" style={{ width: u(44), borderRight: `${u(0.6)} solid ${INK}` }}><Photo name="table" at="40% 0%" /></div>}
            >
              <Balloon left={4} bottom={12} width={23} tail="down-left">Which one, love?</Balloon>
              <div className="absolute flex flex-col" style={{ left: u(47), right: u(3), top: u(3), bottom: u(6.5), gap: u(1.8) }}>
                <h2 className="nr-big" style={{ fontSize: u(8.5) }}>Pick your bowl</h2>
                <div role="radiogroup" aria-label="Bowl" className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2" style={{ gap: u(1.8) }}>
                  {BOWLS.map((item, i) => (
                    <button key={item.id} type="button" role="radio" aria-checked={i === pick} onClick={() => { setPick(i); setSent(false); }}
                      className={cn("relative flex min-h-0 flex-col border-[.5svh] border-[#17122e] text-left", i === pick ? "bg-[#17122e] text-white" : "bg-white hover:bg-[#fff3cf]")} style={{ padding: u(1.4) }}>
                      <img src={print(item.id)} alt="" className="h-0 min-h-0 w-full flex-1 object-cover" style={{ marginBottom: u(1) }} />
                      <span className="flex justify-between gap-2 text-[1.12em] leading-tight font-bold"><span>{item.name}</span><span>${item.price}</span></span>
                      <span className="leading-tight">{item.body}</span>
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center bg-white" style={{ gap: `${u(1)} ${u(2)}`, padding: u(1.4), border: `${u(0.5)} solid ${INK}` }}>
                  <span className="font-bold" id="nr-heat">Chilli</span>
                  <div role="radiogroup" aria-labelledby="nr-heat" className="flex">
                    {HEAT.map((label, i) => <button key={label} type="button" role="radio" aria-checked={heat === i} onClick={() => setHeat(i)} className={cn(chip, "-ml-0.5 px-[1.4svh] py-1 first:ml-0", heat === i ? "bg-[#f2452b] text-[#17122e]" : "hover:bg-[#ffb52e]")}>{label}</button>)}
                  </div>
                  <label className="flex items-center gap-2 font-bold">For <input value={name} maxLength={16} onChange={(event) => setName(event.target.value)} placeholder="your name" autoComplete="given-name" className="w-[17svh] border-2 border-[#17122e] px-2 py-1 font-semibold placeholder:text-[#6b6785]" /></label>
                </div>
              </div>
            </Panel>

            <Kitchen bowl={bowl} />

            <Panel
              id="range" w={92} bg={C.leaf} label="How far we ride"
              art={
                <>
                  <Dots id="mp" color="#128660" w={920} h={860} />
                  <g fill="none" stroke={C.paper} strokeWidth="4" strokeDasharray="3 16">{[2, 4, 6].map((ring) => <circle key={ring} cx="110" cy="420" r={ring * 112} strokeWidth="7" />)}</g>
                  <path d="M-10 700C160 640 220 760 360 690S560 560 700 640S860 700 940 640" fill="none" stroke={C.dusk} strokeWidth="58" />
                  <g fill="none" stroke={INK} strokeWidth="38"><path d="M-10 640H940M300-10V880M560-10V880M780-10V880M-10 420H940" /></g><g fill="none" stroke="#fff3cf" strokeWidth="28"><path d="M-10 640H940M300-10V880M560-10V880M780-10V880M-10 420H940" /></g>
                  <path d={`M110 420H${110 + km * 112}`} stroke={tooFar ? INK : C.chili} strokeWidth="13" strokeDasharray="24 18" />
                  <g transform="translate(110 416)"><path d="M-52-6V-62H52V-6Z" fill={C.paper} /><path d="M-64-56L-46-100H46L64-56Z" fill={C.chili} /><path d="M-14-6V-42H14V-6Z" fill={INK} /></g>
                  <g transform={`translate(${110 + km * 112} 412)`}><path d="M0 0C-52-62-46-112 0-112S52-62 0 0Z" fill={tooFar ? C.paper : C.chili} /><path d="M-20-72L0-90L20-72V-52H-20Z" fill={tooFar ? INK : C.paper} /></g>
                </>
              }
            >
              <Caption left={3} top={3} width={30}>The moped is forty years old and knows every street. How far are you?</Caption>
              <div className="absolute bg-white" style={{ left: u(36), top: u(3), width: u(44), padding: u(1.8), border: `${u(0.5)} solid ${INK}` }}>
                <h2 className="nr-big" style={{ fontSize: u(5.6) }} aria-live="polite">{tooFar ? "Too far. It would be cold." : `${minutes(km)} minutes away`}</h2>
                <label className="mt-[1svh] block font-semibold">You are {km.toFixed(1)} km from the kitchen
                  <input type="range" min={0.5} max={7} step={0.5} value={km} onChange={(event) => setKm(Number(event.target.value))} className="block" />
                </label>
                <p>{tooFar ? `We stop at ${MAX_KM} km. You can still come and eat here.` : fee(km) ? `The ride is $${fee(km)}. Within 2 km it is free.` : "The ride is free, because you are close."}</p>
              </div>
              <span data-mark="start" className="absolute" style={{ left: u(24), bottom: 0 }} />
            </Panel>

            <Ride km={Math.min(km, MAX_KM)} name={shown} />
            <span data-mark="end" className="relative w-0" style={{ left: u(-50), marginLeft: u(-2) }} />
            <div ref={rider} aria-hidden className="pointer-events-none absolute left-0 z-20 will-change-transform" style={{ width: u(48), height: u(34.4), marginLeft: u(-24), top: u(49) }}>
              <img src={print("scooter")} alt="" width={1128} height={809} className="nr-motor w-full" />
            </div>

            <Slurp heat={heat} name={shown} />
            <Questions />

            <section id="order" tabIndex={-1} aria-labelledby="nr-order" className="relative shrink-0 bg-[#fff3cf] outline-none" style={{ width: u(100), height: u(86), border: `${u(0.6)} solid ${INK}` }}>
              <svg aria-hidden viewBox="0 0 440 860" className="absolute inset-y-0 left-0 h-full" stroke={INK} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
                <rect x="-10" y="-10" width="460" height="880" fill={C.chili} /><Dots id="or" color={C.broth} w={440} h={860} /><path d="M440-10V870" />
              </svg>
              <img src={print(bowl.id)} alt={bowl.name} className="absolute object-cover" style={{ left: u(4), top: u(43), width: u(36), height: u(30), rotate: "-3deg", border: `${u(0.6)} solid ${INK}`, boxShadow: `0 0 0 ${u(1.2)} #fff` }} />
              <h2 id="nr-order" className="nr-big absolute text-white" style={{ left: u(3.5), top: u(5), width: u(38), fontSize: u(10.5), WebkitTextStroke: `${u(1.1)} ${INK}` }}>Now make it real</h2>
              <form onSubmit={submit} className="absolute flex flex-col justify-center" style={{ left: u(48), right: u(4), top: u(3), bottom: u(8), gap: u(1.7) }}>
                {sent ? (
                  <div role="status">
                    <p className="nr-big" style={{ fontSize: u(7) }}>See you at {arrives(km)}{shown ? `, ${shown}` : ""}.</p>
                    <p className="mt-[2svh] max-w-[40svh]">This is a sample page, so nobody is cooking yet. Connect the form to your own kitchen.</p>
                    <button type="button" onClick={() => setSent(false)} className={cn(chip, "mt-[2.4svh] bg-white px-4 py-2 hover:bg-[#ffb52e]")}>Change the order</button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-bold">How many</span>
                      <span className="flex items-center gap-3 text-[1.2em] font-bold tabular-nums">
                        <button type="button" aria-label="One less" disabled={count === 1} onClick={() => setCount(count - 1)} className={cn(chip, "grid size-9 place-items-center bg-white hover:bg-[#ffb52e] disabled:opacity-40")}><Minus size={18} /></button>
                        <output>{count}</output>
                        <button type="button" aria-label="One more" disabled={count === 9} onClick={() => setCount(count + 1)} className={cn(chip, "grid size-9 place-items-center bg-white hover:bg-[#ffb52e] disabled:opacity-40")}><Plus size={18} /></button>
                      </span>
                    </div>
                    <dl className="grid grid-cols-[1fr_auto] gap-y-[.6svh] border-y-2 border-[#17122e] py-[1.4svh] tabular-nums">
                      <dt>{bowl.name}, chilli: {HEAT[heat].toLowerCase()}</dt><dd>${bowl.price * count}</dd>
                      <dt>The ride, {km.toFixed(1)} km</dt><dd>{tooFar ? "Too far" : money(fee(km))}</dd>
                      <dt className="text-[1.25em] font-bold">Total</dt><dd className="text-[1.25em] font-bold">${total}</dd>
                    </dl>
                    <label className="font-bold">Name<input required value={name} maxLength={16} onChange={(event) => setName(event.target.value)} autoComplete="given-name" className={field} /></label>
                    <label className="font-bold">Address<input required autoComplete="street-address" placeholder="14 Mill Lane, top bell" className={field} /></label>
                    <label className="font-bold">Phone<input required type="tel" autoComplete="tel" className={field} /></label>
                    <button type="submit" disabled={tooFar} className="mt-[.6svh] bg-[#17122e] px-5 py-3 text-lg font-bold text-white hover:bg-[#f2452b] disabled:opacity-50">{tooFar ? `We only ride ${MAX_KM} km` : `Order for $${total}`}</button>
                  </>
                )}
              </form>
            </section>

            <footer id="visit" tabIndex={-1} className="relative flex shrink-0 flex-col overflow-hidden text-white outline-none" style={{ width: u(104), height: u(86), background: C.night, border: `${u(0.6)} solid ${INK}`, padding: u(4) }}>
              <h2 className="nr-big" style={{ fontSize: u(8.8) }}>Or come and<br />eat at the counter</h2>
              <div className="mt-[4svh] grid grid-cols-[1.1fr_1fr_.8fr]" style={{ gap: u(4) }}>
                <div>
                  <h3 className="font-bold text-[#ffb52e]">Open</h3>
                  <dl className="mt-[1svh] grid gap-[.6svh] tabular-nums">
                    <div className="flex justify-between"><dt>Mon to Thu</dt><dd>6 pm to 2 am</dd></div>
                    <div className="flex justify-between"><dt>Fri and Sat</dt><dd>6 pm to 4 am</dd></div>
                    <div className="flex justify-between"><dt>Sunday</dt><dd>Asleep</dd></div>
                  </dl>
                </div>
                <address className="not-italic">
                  <h3 className="font-bold text-[#ffb52e]">Kitchen</h3>
                  <p className="mt-[1svh]">3 Sample Street, under the railway arch</p>
                  <a href="mailto:hello@example.com" className="underline underline-offset-4 hover:text-[#ffb52e]">hello@example.com</a>
                  <p className="mt-[1.4svh]">Noodle Run is a made-up kitchen.</p>
                </address>
                <nav aria-label="Footer">
                  <h3 className="font-bold text-[#ffb52e]">Go back to</h3>
                  <ul className="mt-[1svh] grid gap-[.4svh]">{LINKS.slice(0, 4).map(([id, label]) => <li key={id}><a href={`#${id}`} onClick={jump(id)} className="underline-offset-4 hover:underline">{label}</a></li>)}</ul>
                </nav>
              </div>
              <p className="mt-[2.4svh] text-[max(11px,1.55svh)] leading-snug">
                Photographs, edited:{" "}
                {CREDITS.map(({ by, licence, url, files }, i) => <span key={files}>{i ? ", " : ""}<a href={url} title={files} className="underline underline-offset-2 hover:text-[#ffb52e]">{by}</a> ({licence})</span>)}
              </p>
              <div className="absolute inset-x-0 bottom-0 overflow-hidden" style={{ height: u(27), borderTop: `${u(0.6)} solid ${INK}` }}><Photo name="pour" at="50% 62%" /></div>
            </footer>
          </main>
        </div>
      </div>
    </TemplatePage>
  );
}

const ASKED = [
  { q: "What if it spills?", a: "Then I get that one, and you get another.", bg: C.dusk, who: "dog", at: { left: 36, top: 9.5, width: 27 } },
  { q: "Is there one without meat?", a: "Me. Chickpeas, carrots and buckwheat.", bg: C.broth, who: "chickpea", at: { left: 38, top: 14, width: 26 } },
  { q: "Do I give the bowl back?", a: "Leave it on the step. I come by at noon.", bg: C.chili, who: "scooter", at: { left: 32, top: 12, width: 33 } },
  { q: "Will the noodles go soft?", a: "We ride apart. You pour me in at home.", bg: C.leaf, who: "slurp", at: { left: 39, top: 13, width: 27 } },
];

function Questions() {
  return (
    <section id="questions" tabIndex={-1} aria-labelledby="nr-q" className="shrink-0 outline-none" style={{ width: u(134), height: u(86) }}>
      <h2 id="nr-q" className="nr-big flex items-center" style={{ fontSize: u(8.5), height: u(12) }}>Asked at the counter</h2>
      <div className="grid grid-cols-2" style={{ gap: u(2) }}>
        {ASKED.map(({ q, a, bg, who, at }, i) => (
          <Panel key={q} w={66} h={36} bg={bg}>
            <Cutout name={who} {...at} className={who === "chickpea" ? "nr-card" : undefined} turn={i % 2 ? 3 : -3} />
            <h3><Balloon left={3} top={2} width={25} tail="down-left">{q}</Balloon></h3>
            <Balloon left={7} top={20} width={27} tail="down-right" late>{a}</Balloon>
          </Panel>
        ))}
      </div>
    </section>
  );
}

export default NoodleRunTemplate;
