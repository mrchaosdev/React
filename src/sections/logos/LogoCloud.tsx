import type { SimpleIcon } from "simple-icons";
import { Marquee } from "@/components/effects/marquee/Marquee";
import { Container } from "@/components/ui/container/Container";

export type LogoCloudProps = {
  label?: string;
  logos?: SimpleIcon[];
};

/** Invented marks, so nothing implies a real company endorses anything. */
const DEFAULT_LOGOS = (
  [
    ["alpha", "Company A", "M12 2 22 20H2z"],
    ["bravo", "Company B", "M4 4h16v16H4z"],
    ["charlie", "Company C", "M12 2a10 10 0 100 20 10 10 0 000-20z"],
    ["delta", "Company D", "M12 1 23 12 12 23 1 12z"],
    ["echo", "Company E", "M3 4h18v4H3zm0 6h18v4H3zm0 6h18v4H3z"],
    ["foxtrot", "Company F", "M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"],
  ] as const
).map(([slug, title, path]) => ({ slug, title, path }) as SimpleIcon);

function LogoMark({ icon }: { icon: SimpleIcon }) {
  return (
    <span className="flex items-center gap-2.5 text-[var(--muted)]">
      <svg viewBox="0 0 24 24" className="size-5 fill-current sm:size-6" aria-hidden>
        <path d={icon.path} />
      </svg>
      <span translate="no" className="text-lg font-semibold whitespace-nowrap sm:text-xl">{icon.title}</span>
    </span>
  );
}

/** One quiet line of marks. Pass `logos` (simple-icons entries) to use real ones. */
export function LogoCloud({
  label = "Placeholder logos. Swap in companies that gave you permission.",
  logos = DEFAULT_LOGOS,
}: LogoCloudProps) {
  return (
    <section className="w-full border-y border-[var(--border)] py-10">
      <Container>
        <p className="mb-6 text-sm text-[var(--muted)]">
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
