import { BokehField } from "./BokehField";

export default function BokehFieldDemo() {
  return (
    <BokehField className="min-h-80 w-full max-w-4xl rounded-[var(--radius-xl)] border border-pink-200/10 shadow-2xl">
      <div className="flex min-h-80 items-center p-8 @sm:p-12">
        <div className="max-w-md">
          <p className="text-[10px] tracking-[0.28em] text-pink-100/55 uppercase">Optical atmosphere</p>
          <h3 className="mt-4 text-4xl font-light tracking-[-0.055em] text-white @sm:text-5xl">Soft focus,<br />sharp feeling.</h3>
        </div>
      </div>
    </BokehField>
  );
}
