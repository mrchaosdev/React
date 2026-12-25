import { Meteors } from "./Meteors";

export default function MeteorsDemo() {
  return (
    <div className="relative aspect-[8/5] w-full max-w-xl overflow-hidden bg-[linear-gradient(#0b1020,#1c2c4a)]">
      <Meteors count={18} />
    </div>
  );
}
