import { DepthLines } from "./DepthLines";

const photo = (name: string) => `${import.meta.env.BASE_URL}images/photos/${name}.webp`;

export default function DepthLinesDemo() {
  return (
    <DepthLines className="w-full max-w-xl">
      <img src={photo("hot-rod")} alt="A hot rod seen from the front" className="aspect-[8/5] w-full object-cover" />
    </DepthLines>
  );
}
