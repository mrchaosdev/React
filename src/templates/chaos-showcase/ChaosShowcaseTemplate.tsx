import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Card3D } from "@/components/cards/card-3d/Card3D";
import { TrailCursor } from "@/components/cursor/trail-cursor/TrailCursor";
import { DepthCarousel } from "@/components/media/depth-carousel/DepthCarousel";
import { StickyStack } from "@/components/scroll/sticky-stack/StickyStack";
import { cn } from "@/lib/cn";
import { TemplatePage } from "../shared/TemplatePage";
import { photo } from "../shared/photo";
import { PhotoWall, type WallPhoto } from "./PhotoWall";

const PHOTOS: WallPhoto[] = [
  ["two-cars", "Two old saloons in front of yellow garage doors"],
  ["coffee-red", "A cup of coffee on a red table"],
  ["tuk-tuk", "The front of a blue tuk-tuk"],
  ["leopard", "A leopard crossing a dirt road"],
  ["times-square", "Billboards at night"],
  ["turntable", "The arm of a record player"],
  ["red-boat", "A red rowing boat on green water"],
  ["tricycle", "A child’s red tricycle on a doorstep"],
  ["camper-van", "A camper van parked in a row"],
  ["coloured-street", "Washing strung across a street of painted houses"],
  ["hot-rod", "A lowered vintage car"],
  ["green-bicycle", "A green bicycle against a wooden wall"],
  ["black-dog", "A black dog on wooden boards"],
].map(([name, alt]) => ({ src: photo(name), alt }));

const CARS = [
  { name: "hot-rod", title: "Low", body: "Chopped, dropped and driven here on its own wheels.", tone: "bg-[#111] text-white" },
  { name: "tuk-tuk", title: "Loud", body: "You hear it two streets before you see it.", tone: "bg-[#0d6e78] text-white" },
  { name: "camper-van", title: "Slow", body: "Arrived on Tuesday. The show was on Sunday.", tone: "bg-[#e5392b] text-white" },
];

/** Inline, because a font family, weight, size and leading class would override each other in cn(). */
const display = {
  fontFamily: '"Big Shoulders", Impact, sans-serif',
  fontWeight: 900,
  lineHeight: 0.84,
  textTransform: "uppercase",
} as const;

function Lightbox({ item, onClose }: { item: WallPhoto | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (item && dialog && !dialog.open) dialog.showModal();
  }, [item]);
  return (
    <dialog
      ref={ref}
      aria-label={item?.alt}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && ref.current?.close()}
      className="m-auto max-h-none max-w-[min(94vw,75rem)] bg-transparent backdrop:bg-black/85"
    >
      {item ? (
        <figure className="relative">
          <img src={item.src} alt={item.alt} className="max-h-[82svh] w-auto" />
          <figcaption className="mt-3 text-lg text-white">{item.alt}</figcaption>
          <button type="button" autoFocus onClick={() => ref.current?.close()} aria-label="Close" className="absolute top-3 right-3 grid size-11 place-items-center bg-[#ffd000] text-black hover:bg-white focus-visible:outline-3 focus-visible:outline-white">
            <X aria-hidden />
          </button>
        </figure>
      ) : null}
    </dialog>
  );
}

/** Loud on purpose: an endless wall of photos to drag, then the library's 3D and scroll pieces with real pictures in them. */
export function ChaosShowcaseTemplate() {
  const [open, setOpen] = useState<WallPhoto | null>(null);

  return (
    <TemplatePage
      name="Chaos Showcase"
      fonts={["Big+Shoulders:opsz,wght@10..72,800..900", "Archivo:wght@400..700"]}
      className="font-[Archivo,sans-serif] text-lg"
      theme={{
        "--background": "#ffd000",
        "--surface": "#ffffff",
        "--foreground": "#111111",
        "--muted": "#3d3600",
        "--border": "#111111",
        "--border-strong": "#111111",
        "--primary": "#e5392b",
      }}
    >
      <header className="relative h-svh min-h-[34rem] overflow-hidden">
        <PhotoWall photos={PHOTOS} onOpen={setOpen} className="absolute inset-0 bg-[#ffd000]" />
        <div className="pointer-events-none absolute inset-0 flex flex-col items-start justify-between">
          <h1 style={display} className="bg-[#ffd000] pt-4 pr-6 pl-4 text-[clamp(4.5rem,13.5vw,16rem)] sm:pl-7">
            Chaos Studio
          </h1>
          <p className="mb-20 max-w-60 bg-[#111] px-4 py-3 text-base text-white sm:mb-0 sm:self-end">Drag the wall. It has no edges. Click a photo to see all of it.</p>
        </div>
      </header>

      <main>
        <section className="px-4 py-14 sm:px-7 lg:py-20">
          <StickyStack top={20} offset={16}>
            {CARS.map((car) => (
              <div key={car.name} className={cn("mb-6 grid min-h-[70svh] overflow-hidden md:grid-cols-[1fr_1.6fr]", car.tone)}>
                <div className="flex flex-col justify-between gap-6 p-6 sm:p-9">
                  <h2 style={display} className="text-[clamp(5rem,15vw,17rem)]">{car.title}</h2>
                  <p className="max-w-xs text-xl">{car.body}</p>
                </div>
                <img src={photo(car.name)} alt="" loading="lazy" className="size-full min-h-64 object-cover" />
              </div>
            ))}
          </StickyStack>
        </section>

        <section className="overflow-hidden bg-[#111] py-14 text-white lg:py-20">
          <h2 style={display} className="px-4 text-[clamp(3rem,11vw,13rem)] sm:px-7">Flick through it</h2>
          <div className="mt-4 sm:mt-20">
            <DepthCarousel items={PHOTOS.slice(0, 8).map((item) => ({ image: item.src, alt: item.alt }))} cardWidth={560} cardHeight={420} radius={0} depth={220} spread={150} tilt={14} tint="#111111" />
          </div>
        </section>

        <section className="relative grid overflow-hidden lg:grid-cols-2">
          <TrailCursor contained color="#e5392b" secondaryColor="#ffffff" trailWidth={9} trailLength={34} glowIntensity={0} blendMode="normal" />
          <div className="flex flex-col justify-between gap-10 px-4 py-14 sm:px-7 lg:py-20">
            <h2 style={display} className="text-[clamp(4.5rem,13vw,15rem)]">Come and make a mess</h2>
            <p className="max-w-md text-xl">
              We do posters, sleeves, films and signs for people who are not scared of yellow.{" "}
              <a href="mailto:hello@example.com" className="font-semibold underline decoration-2 underline-offset-4 focus-visible:outline-3 focus-visible:outline-current">hello@example.com</a>
            </p>
          </div>
          <div className="grid place-items-center px-6 pb-20 lg:py-20">
            <Card3D className="aspect-[4/5] w-full max-w-md" max={14} depth={60}>
              <img src={photo("leopard")} alt="A leopard on a dirt road looking at the camera" loading="lazy" className="size-full object-cover object-[63%_50%]" />
            </Card3D>
          </div>
        </section>
      </main>
      <footer className="bg-[#111] px-4 pt-6 pb-24 text-base text-white/75 sm:px-7">
        <p>Chaos Studio is a demo. Photo credits are in public/images/photos/CREDITS.md.</p>
      </footer>
      <Lightbox item={open} onClose={() => setOpen(null)} />
    </TemplatePage>
  );
}

export default ChaosShowcaseTemplate;
