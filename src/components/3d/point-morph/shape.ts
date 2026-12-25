export type PointShape = {
  /** x, y, z, shade per point. A negative shade uses the accent colour. */
  position: Int16Array;
  /** x, y, z and a spare per point. */
  normal: Int8Array;
};

export type Point = { at: [number, number, number]; shade?: number; normal?: [number, number, number]; accent?: boolean };

const clamp = (value: number) => Math.max(-1, Math.min(1, value));

/** Build a shape in code. Keep it inside a sphere of radius 1. */
export function makeShape(count: number, point: (index: number) => Point): PointShape {
  // sorted by height, like the files from blender/points.py, so morphs flow
  const points = Array.from({ length: count }, (_, i) => point(i)).sort((a, b) => a.at[1] - b.at[1]);
  const position = new Int16Array(count * 4);
  const normal = new Int8Array(count * 4);
  points.forEach(({ at, shade = 1, normal: n = [0, 0, 1], accent }, i) => {
    [...at, accent ? -shade : shade].forEach((value, k) => (position[i * 4 + k] = clamp(value) * 32767));
    n.forEach((value, k) => (normal[i * 4 + k] = clamp(value) * 127));
  });
  return { position, normal };
}

/** Read a file written by blender/points.py: 12 bytes per point. */
export async function loadShape(url: string): Promise<PointShape> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  const buffer = await response.arrayBuffer();
  const count = Math.floor(buffer.byteLength / 12);
  const shorts = new Int16Array(buffer, 0, count * 6);
  const bytes = new Int8Array(buffer, 0, count * 12);
  const position = new Int16Array(count * 4);
  const normal = new Int8Array(count * 4);
  for (let i = 0; i < count; i++) {
    for (let k = 0; k < 4; k++) {
      position[i * 4 + k] = shorts[i * 6 + k];
      normal[i * 4 + k] = bytes[i * 12 + 8 + k];
    }
  }
  return { position, normal };
}
