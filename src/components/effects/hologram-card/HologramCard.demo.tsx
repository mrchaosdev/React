import { HologramCard } from "./HologramCard";

const photo = (name: string) => `${import.meta.env.BASE_URL}images/photos/${name}.webp`;

export default function HologramCardDemo() {
  return (
    <HologramCard className="w-full max-w-[15rem]">
      <div className="bg-[#1a1613] p-3 text-white">
        <img src={photo("leopard")} alt="A leopard on a dirt road" className="aspect-[4/3.6] w-full rounded-md object-cover object-[63%_50%]" />
        <div className="flex items-baseline justify-between px-1 pt-3 pb-1">
          <p className="text-xl font-bold tracking-tight">Leopard</p>
          <p className="text-base tabular-nums">58 km/h</p>
        </div>
      </div>
    </HologramCard>
  );
}
