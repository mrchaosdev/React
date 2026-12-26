import { useState } from "react";

export type GuestNote = { text: string; name: string; hand: string; ink: string; size?: number };
export type TestimonialsGuestbookProps = { title?: string; pages?: [GuestNote[], GuestNote[]][] };

/** Sample notes by invented guests. Only publish words a real customer agreed to. */
const PAGES: [GuestNote[], GuestNote[]][] = [
  [
    [
      { text: "The bath is as long as I am. I am 6 foot 5. I may never leave.", name: "Oskar, room 3", hand: "Reenie Beanie", ink: "#1b3a8a", size: 1.35 },
      { text: "You remembered I don’t eat eggs. That was two years ago!", name: "Farida N.", hand: "Homemade Apple", ink: "#222222", size: 0.72 },
    ],
    [
      { text: "THERE IS A CAT. HER NAME IS DUCHESS. TEN OUT OF TEN", name: "Billie, age 8", hand: "Gloria Hallelujah", ink: "#b3202c", size: 0.86 },
      { text: "Quiet, warm, and nobody asked us to rate anything.", name: "The Lindqvists", hand: "Nanum Pen Script", ink: "#1f5c3a", size: 1.35 },
    ],
  ],
  [
    [
      { text: "Came for one night, missed the ferry, stayed four. Best mistake this year.", name: "Jonah and Pim", hand: "Covered By Your Grace", ink: "#5a2a82", size: 1.12 },
      { text: "The key is heavy enough that I did not lose it.", name: "R. Achterberg", hand: "Mrs Saint Delafield", ink: "#222222", size: 1.35 },
    ],
    [
      { text: "Please tell the cook about the soup. She will know which soup.", name: "Table by the window", hand: "Shadows Into Light", ink: "#1b3a8a", size: 1.05 },
      { text: "Duchess slept on my coat. I have kept the hair.", name: "Mina", hand: "Just Another Hand", ink: "#b3202c", size: 1.45 },
    ],
  ],
];

/** A guestbook left open on the desk. Every guest writes in their own hand, and the page turns. */
export function TestimonialsGuestbook({ title = "From the book on the front desk", pages = PAGES }: TestimonialsGuestbookProps) {
  const [at, setAt] = useState(0);
  const hands = [...new Set(pages.flat(2).map((note) => note.hand))].map((hand) => `family=${hand.replace(/ /g, "+")}`).join("&");
  return (
    <section className="flex min-h-[45rem] flex-col justify-center bg-[#8b2f3c] px-3 py-10 text-[#222] sm:px-10">
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?${hands}&family=IM+Fell+English&display=swap`} precedence="default" />
      <div className="mx-auto w-full max-w-6xl rounded-lg bg-[#2b1a16] p-2 shadow-[0_40px_60px_-24px_rgb(0_0_0/.7)] sm:p-3">
        <div className="grid bg-[#faf8ef] md:grid-cols-2">
          {pages[at].map((notes, side) => (
            <div key={`${at}-${side}`} className={`flex min-h-[17rem] animate-[gb-in_.35s_ease-out] flex-col gap-9 bg-[repeating-linear-gradient(transparent_0_2.9rem,#b9cfe0_2.9rem_3rem)] bg-[position:0_4.4rem] px-6 pt-6 pb-9 motion-reduce:animate-none sm:px-10 md:min-h-[33rem] ${side ? "md:shadow-[inset_26px_0_26px_-22px_rgb(0_0_0/.35)]" : "md:shadow-[inset_-26px_0_26px_-22px_rgb(0_0_0/.35)]"}`}>
              {side === 0 ? <h2 className="font-[IM_Fell_English,serif] text-2xl leading-[3rem]">{title}</h2> : <span aria-hidden className="h-12 max-md:hidden" />}
              {notes.map((note) => (
                <figure key={note.name} style={{ fontFamily: `"${note.hand}", cursive`, color: note.ink, fontSize: `${(note.size ?? 1) * 2}rem` }} className="leading-[3rem]">
                  <blockquote>{note.text}</blockquote>
                  <figcaption className="pl-[18%]">{note.name}</figcaption>
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>
      <button type="button" onClick={() => setAt((at + 1) % pages.length)} className="mx-auto mt-7 min-h-12 px-4 font-[IM_Fell_English,serif] text-2xl text-white underline decoration-1 underline-offset-8 hover:decoration-3 focus-visible:outline-3 focus-visible:outline-white">Turn the page</button>
      <style>{"@keyframes gb-in{from{opacity:0;transform:translateX(14px)}}"}</style>
    </section>
  );
}

export default TestimonialsGuestbook;
