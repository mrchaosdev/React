import { useState } from "react";

export type CTAShopSignProps = {
  open?: { sign: string; line: string; action: string; href: string };
  closed?: { sign: string; line: string; action: string; href: string };
  /** Hours the shop is open, 24-hour clock. */
  hours?: [number, number];
};

const OPEN = { sign: "OPEN", line: "Come in. The kettle is on and someone who knows about pianos is in the back.", action: "How to find us", href: "#map" };
const CLOSED = { sign: "CLOSED", line: "We are at home. Leave a note about your piano and we ring you in the morning.", action: "Leave a note", href: "mailto:hello@example.com" };

/** The sign on the door. It starts on the right side for the time of day, and you can turn it over. */
export function CTAShopSign({ open = OPEN, closed = CLOSED, hours = [9, 18] }: CTAShopSignProps) {
  const [isOpen, setOpen] = useState(() => {
    const now = new Date().getHours();
    return now >= hours[0] && now < hours[1];
  });
  const side = isOpen ? open : closed;
  const face = "absolute inset-0 grid place-items-center rounded-xl border-[10px] text-[clamp(3.6rem,10vw,8.4rem)] leading-none backface-hidden sm:border-[14px]";
  return (
    <section className="relative flex min-h-[45rem] flex-col items-center justify-between overflow-hidden bg-[#1c5a49] px-5 pb-12 text-[#f6f1e0]">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Passion+One:wght@400;700&family=Overlock:wght@400;700&display=swap" precedence="default" />
      {/* door panels and glass */}
      <div aria-hidden className="absolute inset-x-[6%] top-0 bottom-72 sm:bottom-52 rounded-b-xl border-x-[16px] border-b-[16px] border-[#123f33] bg-[linear-gradient(115deg,#a9cfc9_0_30%,#c3e0db_30%_42%,#a9cfc9_42%_60%,#c3e0db_60%_66%,#a9cfc9_66%)]" />
      <div className="relative origin-top animate-[ss-sway_4s_ease-in-out_infinite_alternate] perspective-[1200px] motion-reduce:animate-none">
        <svg viewBox="0 0 400 170" aria-hidden className="mx-auto block h-32 w-[min(76vw,28rem)] sm:h-40"><path d="M200 0 40 170M200 0 360 170" stroke="#2b2b26" strokeWidth="5" fill="none" /><circle cx="200" cy="6" r="12" fill="#2b2b26" /></svg>
        <button type="button" onClick={() => setOpen(!isOpen)} aria-label={`The sign says ${side.sign}. Turn it over`} className="relative block h-52 w-[min(84vw,36rem)] rounded-xl font-[Passion_One,sans-serif] transition-transform duration-700 ease-[cubic-bezier(.3,1.3,.5,1)] transform-3d focus-visible:outline-4 focus-visible:outline-offset-6 focus-visible:outline-[#2b2b26] motion-reduce:transition-none sm:h-64" style={{ transform: `rotateY(${isOpen ? 0 : 180}deg)` }}>
          <span className={`${face} border-[#c8322b] bg-[#fffdf4] text-[#c8322b]`}>{open.sign}</span>
          <span className={`${face} rotate-y-180 border-[#fffdf4] bg-[#c8322b] text-[#fffdf4]`}>{closed.sign}</span>
        </button>
        <p className="mt-4 text-center font-[Overlock,sans-serif] text-lg font-bold text-[#123f33]">Press the sign to turn it</p>
      </div>
      <div className="relative mt-24 flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-10 gap-y-5 font-[Overlock,sans-serif]">
        <p aria-live="polite" className="max-w-xl text-2xl leading-snug sm:text-3xl">{side.line}</p>
        <a href={side.href} className="rounded-full bg-[#f3c14b] px-9 py-4 text-2xl font-bold text-[#143b30] hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-4">{side.action}</a>
      </div>
      <style>{"@keyframes ss-sway{from{rotate:-1.4deg}to{rotate:1.4deg}}"}</style>
    </section>
  );
}

export default CTAShopSign;
