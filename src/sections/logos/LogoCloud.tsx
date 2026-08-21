import { Marquee } from "@/components/effects/marquee/Marquee";
import { Container } from "@/components/ui/container/Container";

export type LogoCloudProps = {
  label?: string;
  logos?: string[];
};

const DEFAULT_LOGOS = [
  "VERCEL",
  "LINEAR",
  "RAYCAST",
  "SUPABASE",
  "RESEND",
  "CLERK",
  "NEON",
  "STRIPE",
];

/**
 * Wordmark cloud on an infinite track. Text logos keep the section
 * dependency-free — swap in SVGs when you have real brands.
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
        {logos.map((logo) => (
          <span
            key={logo}
            className="text-xl font-semibold tracking-[0.15em] text-[var(--muted)] opacity-60 transition-opacity duration-300 hover:opacity-100 sm:text-2xl"
          >
            {logo}
          </span>
        ))}
      </Marquee>
    </section>
  );
}

export default LogoCloud;
