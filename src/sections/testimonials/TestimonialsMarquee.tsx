import { Marquee } from "@/components/effects/marquee/Marquee";
import { Container } from "@/components/ui/container/Container";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
};

const DEFAULT: Testimonial[] = [
  "Placeholder quote. One concrete thing the customer did and what changed afterwards.",
  "Placeholder quote. Short ones work too.",
  "Placeholder quote. Name the feature they use and the job it replaced, in their own words.",
  "Placeholder quote. A doubt they had before trying it, and what settled it.",
  "Placeholder quote. Only publish words a real customer agreed to.",
  "Placeholder quote. Keep it under three lines so the row stays level.",
].map((quote, index) => ({ quote, name: `Customer ${index + 1}`, role: "Role, company" }));

function Quote({ item }: { item: Testimonial }) {
  return (
    <figure className="flex w-[min(320px,80vw)] shrink-0 flex-col justify-between gap-5 self-stretch border-t-2 border-[var(--border-strong)] pt-4 sm:w-[420px]">
      <blockquote className="font-display text-xl leading-snug break-words">“{item.quote}”</blockquote>
      <figcaption className="text-sm break-words">
        {item.name} <span className="text-[var(--muted)]">{item.role}</span>
      </figcaption>
    </figure>
  );
}

export function TestimonialsMarquee({
  items = DEFAULT,
  title = "What customers say",
}: {
  items?: Testimonial[];
  title?: string;
}) {
  const reduced = useReducedMotion();
  const half = Math.ceil(items.length / 2);
  const rows = [items.slice(0, half), items.slice(half)].filter((row) => row.length);

  return (
    <section className="w-full overflow-hidden py-10 md:py-16">
      <Container>
        <h2 className="mb-10 font-display text-4xl font-bold tracking-tight break-words sm:text-5xl">{title}</h2>
        {reduced ? (
          <ul className="grid gap-4 md:grid-cols-3">
            {items.map((item, index) => (
              <li key={index} className="[&>*]:h-full [&>*]:w-full">
                <Quote item={item} />
              </li>
            ))}
          </ul>
        ) : null}
      </Container>
      {reduced ? null : (
        <div className="space-y-4">
          {rows.map((row, rowIndex) => (
            <Marquee key={rowIndex} speed={rowIndex ? 52 : 44} direction={rowIndex ? "right" : "left"}>
              {row.map((item, index) => (
                <Quote key={index} item={item} />
              ))}
            </Marquee>
          ))}
        </div>
      )}
    </section>
  );
}

export default TestimonialsMarquee;
