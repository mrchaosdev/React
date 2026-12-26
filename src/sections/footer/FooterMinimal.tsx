import { Fragment } from "react";

type Bit = string | { label: string; href: string };
export type FooterMinimalProps = { bits?: Bit[] };

const BITS: Bit[] = [
  "Hedgerow is a seed library in a converted bus. You can ",
  { label: "borrow seeds", href: "#borrow" }, ", ",
  { label: "bring some back", href: "#return" }, " or read ",
  { label: "how it works", href: "#how" }, ". We are ",
  { label: "parked by the canal", href: "#map" }, " until October. Write to ",
  { label: "bus@example.com", href: "mailto:bus@example.com" }, ", or see ",
  { label: "what we do with your data", href: "#privacy" }, ", which is almost nothing.",
];

/** A footer you can read aloud: every link sits inside one paragraph, where it makes sense. */
export function FooterMinimal({ bits = BITS }: FooterMinimalProps) {
  return (
    <footer className="bg-white px-5 py-14 font-[Spectral,serif] text-[#176034] sm:px-10 sm:py-20">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Spectral:ital,wght@0,400;0,500;1,400&display=swap" precedence="default" />
      <p className="max-w-[34em] text-[clamp(1.5rem,3.3vw,3.1rem)] leading-[1.32] tracking-[-0.02em]">
        {bits.map((bit, index) =>
          typeof bit === "string" ? (
            <Fragment key={index}>{bit}</Fragment>
          ) : (
            <a key={index} href={bit.href} className="bg-[linear-gradient(#bfeeb0,#bfeeb0)] bg-[length:100%_0.14em] bg-[position:0_92%] bg-no-repeat transition-[background-size] duration-200 hover:bg-[length:100%_100%] focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none">{bit.label}</a>
          ),
        )}
      </p>
    </footer>
  );
}

export default FooterMinimal;
