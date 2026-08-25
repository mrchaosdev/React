import { PrismaticBorder } from "./PrismaticBorder";

export default function PrismaticBorderDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-5 @sm:grid-cols-2">
      <PrismaticBorder>
        <div className="p-7">
          <p className="text-sm font-semibold">Prismatic card</p>
          <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
            Rotating conic gradient, isolated in CSS.
          </p>
        </div>
      </PrismaticBorder>
      <PrismaticBorder speed={4} intensity={0.85} radius={18}>
        <div className="p-7">
          <p className="text-sm font-semibold">Fast pulse</p>
          <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
            Useful for pricing cards and CTAs.
          </p>
        </div>
      </PrismaticBorder>
    </div>
  );
}
