import { PointMorph, type PointStage } from "./PointMorph";

const STAGES: PointStage[] = [{ shape: "/points/camera.bin", scale: 1.45 }];

export default function PointMorphCard() {
  return <PointMorph stages={STAGES} progress={0} size={1.2} label="Camera drawn in dots" className="h-full min-h-48" />;
}
