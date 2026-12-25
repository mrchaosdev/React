import { Shine } from "./Shine";

const photo = (name: string) => `${import.meta.env.BASE_URL}images/photos/${name}.webp`;

export default function ShineDemo() {
  return (
    <div className="flex items-center justify-center gap-6">
      <Shine mode="loop" duration={2.8} className="w-56">
        <img src={photo("typewriter-parts")} alt="The inside of a typewriter" className="aspect-square w-full object-cover" />
      </Shine>
      <Shine className="w-56">
        <img src={photo("turntable")} alt="A record on a turntable" className="aspect-square w-full object-cover" />
      </Shine>
    </div>
  );
}
