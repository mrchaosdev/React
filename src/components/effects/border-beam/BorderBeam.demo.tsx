import { BorderBeam } from "./BorderBeam";

export default function BorderBeamDemo() {
  return (
    <div className="relative flex w-full max-w-xl items-center gap-6 rounded-[28px] bg-[#1d1c2c] p-5 text-white">
      <img src={`${import.meta.env.BASE_URL}images/covers/moon.webp`} alt="Record cover: a ladder leaning on the moon" className="w-[45%] rounded-2xl" />
      <div className="min-w-0">
        <p className="text-3xl leading-none font-bold tracking-tight">Ladder Included</p>
        <p className="mt-3 text-lg text-white/75">Night Bus</p>
        <p className="mt-8 font-semibold text-[var(--primary)]">Playing now</p>
      </div>
      <BorderBeam borderWidth={4} size={30} duration={5} glow={14} />
    </div>
  );
}
