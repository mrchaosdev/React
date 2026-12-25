import { Tilt } from "./Tilt";

const photo = (name: string) => `${import.meta.env.BASE_URL}images/photos/${name}.webp`;

export default function TiltDemo() {
  return (
    <div className="flex items-center justify-center gap-8">
      <Tilt className="w-56">
        <img src={photo("camper-van")} alt="A camper van" className="aspect-square w-full object-cover" />
      </Tilt>
      <Tilt max={22} glare={false} className="w-56">
        <img src={photo("tuk-tuk")} alt="A tuk-tuk" className="aspect-square w-full object-cover" />
      </Tilt>
    </div>
  );
}
