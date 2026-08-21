import { Marquee } from "@/components/effects/marquee/Marquee";
import { Spotlight } from "@/components/effects/spotlight/Spotlight";
import { Section } from "@/components/ui/section/Section";

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
};

const DEFAULT: Testimonial[] = [
  { quote: "Dropped the hero in on a Friday and shipped the site Monday.", name: "Mai", role: "Freelance dev" },
  { quote: "The performance labels alone saved me a week of profiling.", name: "Tuan", role: "Frontend lead" },
  { quote: "Finally an effects kit that does not smuggle in Three.js.", name: "Linh", role: "Product engineer" },
  { quote: "Copy the folder, change the tokens, done. That is the whole ritual.", name: "Duc", role: "Design engineer" },
  { quote: "Reduced-motion handled everywhere. My a11y audit was boring.", name: "Ha", role: "Accessibility eng" },
  { quote: "Composing Tilt over Spotlight over GlowBorder just works.", name: "Nam", role: "Creative dev" },
];

function Quote({ item }: { item: Testimonial }) {
  return (
    <Spotlight className="w-[320px] shrink-0 sm:w-[380px]" intensity={0.12}>
      <figure className="flex h-full flex-col justify-between gap-6 p-6">
        <blockquote className="text-sm leading-relaxed">
          “{item.quote}”
        </blockquote>
        <figcaption className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-[linear-gradient(135deg,var(--primary),var(--secondary))] text-xs font-semibold text-white">
            {item.name.slice(0, 1)}
          </span>
          <span className="text-xs">
            <span className="block font-medium">{item.name}</span>
            <span className="block text-[var(--muted)]">{item.role}</span>
          </span>
        </figcaption>
      </figure>
    </Spotlight>
  );
}

export function TestimonialsMarquee({
  items = DEFAULT,
}: {
  items?: Testimonial[];
}) {
  const half = Math.ceil(items.length / 2);

  return (
    <Section
      align="center"
      eyebrow="Reception"
      title="What people do with it"
      bleed={false}
      className="overflow-hidden"
    >
      <div className="space-y-4">
        <Marquee speed={44}>
          {items.slice(0, half).map((item) => (
            <Quote key={item.name} item={item} />
          ))}
        </Marquee>
        <Marquee speed={52} direction="right">
          {items.slice(half).map((item) => (
            <Quote key={item.name} item={item} />
          ))}
        </Marquee>
      </div>
    </Section>
  );
}

export default TestimonialsMarquee;
