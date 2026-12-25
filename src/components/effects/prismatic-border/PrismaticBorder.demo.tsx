import { PrismaticBorder } from "./PrismaticBorder";

export default function PrismaticBorderDemo() {
  return (
    <PrismaticBorder width={12} radius={28} className="w-full max-w-md">
      <div className="p-8">
        <p className="text-4xl leading-none font-bold tracking-tight">Night Ferry</p>
        <p className="mt-3 text-lg text-[var(--muted)]">Friday, 20:30</p>
        <dl className="mt-10 grid grid-cols-3 text-lg">
          {[["Screen", "1"], ["Row", "F"], ["Seat", "12"]].map(([name, value]) => (
            <div key={name}>
              <dt className="text-[var(--muted)]">{name}</dt>
              <dd className="text-2xl font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </PrismaticBorder>
  );
}
