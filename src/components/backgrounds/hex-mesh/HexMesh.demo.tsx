import { HexMesh } from "./HexMesh";

export default function HexMeshDemo() {
  return (
    <HexMesh className="min-h-80 w-full max-w-4xl rounded-[var(--radius-xl)] border border-indigo-300/15 shadow-2xl">
      <div className="grid min-h-80 place-items-center p-7 text-center">
        <div>
          <div className="mx-auto mb-5 h-px w-24 bg-gradient-to-r from-transparent via-cyan-200 to-transparent" />
          <h3 className="text-4xl font-light tracking-[-0.06em] text-white @sm:text-5xl">Reactive lattice</h3>
          <p className="mt-3 text-xs tracking-[0.24em] text-indigo-100/45 uppercase">Move to propagate</p>
        </div>
      </div>
    </HexMesh>
  );
}
