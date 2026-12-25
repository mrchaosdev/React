import { makeShape } from "@/components/3d/point-morph/shape";

/** A station clock stopped at the moment the page opened. */
export function clockShape(date = new Date(), count = 36000) {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const minute = date.getMinutes();
  const hour = (date.getHours() % 12) + minute / 60;

  const bar = (angle: number, from: number, to: number, width: number, z: number, accent = false) => {
    const along = from + (to - from) * random();
    const across = (random() - 0.5) * width;
    const [s, c] = [Math.sin(angle), Math.cos(angle)];
    return { at: [s * along + c * across, c * along - s * across, z] as [number, number, number], accent };
  };

  return makeShape(count, (i) => {
    const part = i / count;
    if (part < 0.3) {
      // the rim, a rounded tube
      const a = random() * Math.PI * 2;
      const b = random() * Math.PI * 2;
      const r = 0.88 + 0.065 * Math.cos(b);
      return { at: [Math.cos(a) * r, Math.sin(a) * r, 0.1 * Math.sin(b)], normal: [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)] };
    }
    if (part < 0.42) {
      const a = random() * Math.PI * 2;
      const r = 0.8 * Math.sqrt(random());
      return { at: [Math.cos(a) * r, Math.sin(a) * r, 0], shade: 0.16 };
    }
    if (part < 0.7) {
      const big = random() < 0.6;
      const mark = big ? Math.floor(random() * 12) * 5 : Math.floor(random() * 60);
      return bar((mark / 60) * Math.PI * 2, big ? 0.6 : 0.72, 0.79, big ? 0.05 : 0.014, 0.02);
    }
    if (part < 0.83) return bar((hour / 12) * Math.PI * 2, -0.12, 0.44, 0.075, 0.05, true);
    if (part < 0.97) return bar((minute / 60) * Math.PI * 2, -0.14, 0.7, 0.05, 0.08, true);
    const a = random() * Math.PI * 2;
    const r = 0.06 * Math.sqrt(random());
    return { at: [Math.cos(a) * r, Math.sin(a) * r, 0.11], accent: true };
  });
}
