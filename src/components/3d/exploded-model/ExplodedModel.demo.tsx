import { ExplodedModel } from "./ExplodedModel";

export default function ExplodedModelDemo() {
  return <ExplodedModel src="/models/lens.glb" defaultAmount={0.55} roll={200} label="A 50 mm camera lens that comes apart into ten pieces" />;
}
