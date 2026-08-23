import {
  siClerk,
  siLinear,
  siNeon,
  siRaycast,
  siResend,
  siStripe,
  siSupabase,
  siVercel,
  type SimpleIcon,
} from "simple-icons";
import { Marquee } from "@/components/effects/marquee/Marquee";
import { Container } from "@/components/ui/container/Container";

export type LogoCloudProps = {
  label?: string;
  logos?: SimpleIcon[];
};

const DEFAULT_LOGOS: SimpleIcon[] = [
  siVercel,
  siLinear,
  siRaycast,
  siSupabase,
  siResend,
  siClerk,
  siNeon,
  siStripe,
];

function LogoMark({ icon }: { icon: SimpleIcon }) {
  return (
    <span className="flex items-center gap-2.5 text-[var(--muted)] opacity-60 transition-opacity duration-300 hover:opacity-100">
      <svg viewBox="0 0 24 24" className="size-5 fill-current sm:size-6" aria-hidden>
        <path d={icon.path} />
      </svg>
      <span className="text-lg font-semibold tracking-[0.1em] sm:text-xl">{icon.title}</span>
    </span>
  );
}

/**
 * Real brand marks on an infinite track — path data from simple-icons
 * (CC0), rendered monochrome via currentColor rather than each brand's own
 * colour so the row reads as one set instead of a logo soup.
 */
export function LogoCloud({
  label = "Trusted by teams shipping fast",
  logos = DEFAULT_LOGOS,
}: LogoCloudProps) {
  return (
    <section className="border-y border-[var(--border)] py-12">
      <Container>
        <p className="mb-8 text-center font-mono text-[11px] tracking-[0.25em] text-[var(--muted)] uppercase">
          {label}
        </p>
      </Container>
      <Marquee speed={34}>
        {logos.map((icon) => (
          <LogoMark key={icon.slug} icon={icon} />
        ))}
      </Marquee>
    </section>
  );
}

export default LogoCloud;
