import type { ReactNode } from "react";
import { CUT, DEEP, FLOORS, HOME, RIDGE, TAN, WIDE, area, type Opening, type Sheet, type Thing } from "./home";

/* Everything here is drawn in centimetres on paper, straight from home.json. */
const T = HOME.outer;
const cm = (value: number) => Math.round(value * 1000) / 10;
const rect = (x0: number, y0: number, x1: number, y1: number) => `M${cm(x0)} ${cm(y0)}H${cm(x1)}V${cm(y1)}H${cm(x0)}Z`;
const INK = "var(--foreground)";
const PAPER = "var(--sheet)";
const metres = (value: number) => value.toFixed(2);

/** A chain of measurements with ticks, along the bottom (`flat`) or up the side. */
function Chain({ stops, at, flat, flip }: { stops: number[]; at: number; flat?: boolean; flip?: (value: number) => number }) {
  const put = flip ?? ((value: number) => value);
  const spot = (value: number) => (flat ? `${cm(put(value))} ${cm(at)}` : `${cm(at)} ${cm(put(value))}`);
  return (
    <g stroke={INK} strokeWidth={1.4}>
      <path d={`M${spot(stops[0])}L${spot(stops[stops.length - 1])}`} />
      {stops.map((value) => <path key={value} d={`M${spot(value)}m-7 7l14 -14M${spot(value)}${flat ? "m0 -11v22" : "m-11 0h22"}`} />)}
      {stops.slice(1).map((value, i) => {
        const mid = (value + stops[i]) / 2;
        const [x, y] = flat ? [cm(put(mid)), cm(at) - 9] : [cm(at) - 9, cm(put(mid))];
        return <text key={value} x={x} y={y} transform={flat ? undefined : `rotate(-90 ${x} ${y})`} textAnchor="middle" fontSize={17} fill={INK} stroke="none">{metres(value - stops[i])}</text>;
      })}
    </g>
  );
}
const Bubble = ({ x, y, children }: { x: number; y: number; children: ReactNode }) => <g><circle cx={cm(x)} cy={cm(y)} r={21} fill={PAPER} stroke={INK} strokeWidth={1.8} /><text x={cm(x)} y={cm(y) + 7} textAnchor="middle" fontSize={20} fontWeight={600} fill={INK}>{children}</text></g>;

/** Furniture seen from above. Fronts face down the page at 0 degrees. */
function Symbol({ thing: [kind, x, y, wide, deep, turn] }: { thing: Thing }) {
  const [w, d] = [cm(wide), cm(deep)];
  const [l, t] = [-w / 2, -d / 2];
  const box = (inset = 0, r = 4) => <rect x={l + inset} y={t + inset} width={w - inset * 2} height={d - inset * 2} rx={r} />;
  const body = () => {
    switch (kind) {
      case "sofa": return <>{box(0, 9)}<path d={`M${l + 18} ${-t}V${t + 20}H${-l - 18}V${-t}M0 ${t + 20}V${-t}`} /></>;
      case "armchair": return <>{box(0, 14)}<path d={`M${l + 12} ${-t}V${t + 17}H${-l - 12}V${-t}`} /></>;
      case "chair": return <>{box(2, 7)}<path d={`M${l + 2} ${t + 8}H${-l - 2}`} /></>;
      case "bed": return <>{box(0, 5)}<path d={`M${l} ${t + 66}H${-l}`} />{(wide > 1.4 ? [-0.25, 0.25] : [0]).map((at) => <rect key={at} x={w * at - 32} y={t + 12} width={64} height={40} rx={9} />)}</>;
      case "stove": return <>{box(0, 3)}<circle r={8} cy={-4} /></>;
      case "shelf": return <>{box(0, 0)}<path d={`M${l} ${t}L${-l} ${-t}`} /></>;
      case "tall": case "wardrobe": return <>{box(0, 0)}<path d={`M${l} ${t}L${-l} ${-t}M${l} ${-t}L${-l} ${t}`} /></>;
      case "counter": return <>{box(0, 0)}<rect x={-28} y={-20} width={56} height={38} rx={6} /><circle cy={-12} r={3} />{[[-120, -11], [-92, -11], [-120, 11], [-92, 11]].map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r={9} />)}</>;
      case "plant": return <><circle r={w / 2} /><path d={Array.from({ length: 9 }, (_, i) => `M0 0L${Math.cos(i * 0.7) * w * 0.62} ${Math.sin(i * 0.7) * w * 0.62}`).join("")} /></>;
      case "lamp": return <><circle r={w / 2} /><circle r={4} /></>;
      case "pendant": return <circle r={w / 2} strokeDasharray="6 5" />;
      case "toilet": return <><rect x={l} y={t} width={w} height={17} rx={3} /><ellipse cy={8} rx={w / 2 - 1} ry={d / 2 - 9} /></>;
      case "basin": return <>{box(0, 3)}<ellipse rx={w * 0.27} ry={d * 0.3} /><circle cy={t + 5} r={2.5} /></>;
      case "washer": return <>{box(0, 3)}<circle r={w * 0.33} /></>;
      case "bath": return <>{box(0, 4)}{box(7, 26)}<circle cx={l + 24} r={4} /></>;
      case "side": return <>{box(0, 2)}<circle r={10} /></>;
      default: return box(0, 3);
    }
  };
  return <g transform={`translate(${cm(x)} ${cm(DEEP - y)}) rotate(${-turn})`} fill={kind === "rug" ? "none" : PAPER} stroke={INK} strokeWidth={kind === "rug" ? 0.9 : 1.3}>{body()}</g>;
}

function Plan({ level, room, onRoom }: { level: number; room: number; onRoom: (index: number) => void }) {
  const floor = FLOORS[level];
  const { x: [sx0, sx1], y: [sy0, sy1], risers } = HOME.stair;
  const down = (y: number) => DEEP - y;
  const going = (sy1 - sy0) / (risers - 1);
  const span = (o: Opening): [number, number, number, number] => o.side === "S" ? [o.from, DEEP - T, o.to, DEEP] : o.side === "N" ? [o.from, 0, o.to, T] : o.side === "W" ? [0, down(o.to), T, down(o.from)] : [WIDE - T, down(o.to), WIDE, down(o.from)];
  const south = floor.openings.filter((o) => o.side === "S").flatMap((o) => [o.from, o.to]);
  const west = floor.rooms.filter((item) => item.box[2] > 10).flatMap((item) => [item.box[1], item.box[3]]);
  const seen = level ? risers - 1 : 8;
  return (
    <svg viewBox="-150 -120 1360 1010" className="block w-full" role="group" aria-label={`Plan of the ${floor.name.toLowerCase()}`}>
      {[["1", 0], ["2", 4.66], ["3", 6.92], ["4", WIDE]].map(([name, x]) => <g key={name}><path d={`M${cm(+x)} -62V${cm(DEEP) + 95}`} stroke={INK} strokeWidth={0.8} strokeDasharray="22 6 4 6" opacity={0.55} /><Bubble x={+x} y={-0.84}>{name}</Bubble></g>)}
      <path d={rect(0, 0, WIDE, DEEP)} fill={INK} />
      {floor.rooms.map((item, i) => {
        const [x0, y0, x1, y1] = item.box;
        return <path key={item.name} d={rect(x0, down(y1), x1, down(y0))} role="button" tabIndex={0} aria-pressed={i === room} aria-label={`${item.name}, ${area(item).toFixed(1)} square metres`} onClick={() => onRoom(i)} onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && (event.preventDefault(), onRoom(i))} fill={i === room ? "color-mix(in oklab, var(--accent) 32%, var(--sheet))" : PAPER} className="cursor-pointer transition-[fill] duration-200 outline-offset-4 hover:fill-[color-mix(in_oklab,var(--accent)_16%,var(--sheet))]" />;
      })}
      <g pointerEvents="none">
        {floor.openings.map((o) => {
          const [x0, y0, x1, y1] = span(o);
          const flat = o.side === "S" || o.side === "N";
          const posts = Array.from({ length: o.parts - 1 }, (_, i) => (i + 1) / o.parts);
          const line = o.side === "S" ? y1 - 0.1 : o.side === "N" ? 0.1 : o.side === "W" ? 0.1 : x1 - 0.1;
          return (
            <g key={o.side + o.from} stroke={INK} strokeWidth={1.5} fill="none">
              <path d={rect(x0, y0, x1, y1)} fill={PAPER} />
              {o.door
                ? <><path d={`M${cm(x0 + 0.05)} ${cm(T)}v95`} strokeWidth={4.5} /><path d={`M${cm(x0 + 0.05)} ${cm(T) + 95}A95 95 0 0 0 ${cm(x0 + 0.05) + 90} ${cm(T)}`} strokeWidth={1} /></>
                : flat
                  ? <path d={`M${cm(x0)} ${cm(line) - 3}H${cm(x1)}M${cm(x0)} ${cm(line) + 3}H${cm(x1)}${posts.map((p) => `M${cm(x0 + (x1 - x0) * p)} ${cm(line) - 8}v16`).join("")}`} strokeWidth={2} />
                  : <path d={`M${cm(line) - 3} ${cm(y0)}V${cm(y1)}M${cm(line) + 3} ${cm(y0)}V${cm(y1)}${posts.map((p) => `M${cm(line) - 8} ${cm(y0 + (y1 - y0) * p)}h16`).join("")}`} strokeWidth={2} />}
            </g>
          );
        })}
        {floor.doors.map((o) => {
          const half = HOME.inner / 2 + 0.01;
          const gap = o.axis === "y" ? rect(o.wall - half, down(o.to), o.wall + half, down(o.from)) : rect(o.from, down(o.wall) - half, o.to, down(o.wall) + half);
          const wide = o.to - o.from;
          const pin = o.hinge === "to" ? o.to : o.from;
          const other = o.hinge === "to" ? o.from : o.to;
          const way = o.swing ?? 1;
          const [hx, hy, ex, ey, cx, cy] = o.axis === "y" ? [o.wall, down(pin), o.wall + way * wide, down(pin), o.wall, down(other)] : [pin, down(o.wall), pin, down(o.wall + way * wide), other, down(o.wall)];
          const sweep = (ex - hx) * (cy - hy) - (ey - hy) * (cx - hx) > 0 ? 1 : 0;
          return <g key={`${o.axis}${o.wall}${o.from}`} stroke={INK} fill="none"><path d={gap} fill={PAPER} stroke="none" />{!o.open && <><path d={`M${cm(hx)} ${cm(hy)}L${cm(ex)} ${cm(ey)}`} strokeWidth={4} /><path d={`M${cm(ex)} ${cm(ey)}A${cm(wide)} ${cm(wide)} 0 0 ${sweep} ${cm(cx)} ${cm(cy)}`} strokeWidth={1} /></>}</g>;
        })}
        {[...floor.things].sort((a, b) => Number(b[0] === "rug") - Number(a[0] === "rug")).map((thing, i) => <Symbol key={i} thing={thing} />)}
        <g stroke={INK} strokeWidth={1.3} fill="none">
          <path d={rect(sx0, down(level ? sy1 : sy0 + seen * going), sx1, down(sy0))} fill={PAPER} />
          <path d={Array.from({ length: seen }, (_, i) => `M${cm(sx0)} ${cm(down(sy0 + i * going))}H${cm(sx1)}`).join("")} />
          {!level && <path d={`M${cm(sx0)} ${cm(down(sy0 + seen * going)) + 14}L${cm(sx1)} ${cm(down(sy0 + seen * going)) - 14}`} strokeWidth={2.4} />}
          <circle cx={cm((sx0 + sx1) / 2)} cy={cm(down(sy0)) - 8} r={5} fill={INK} />
          <path d={`M${cm((sx0 + sx1) / 2)} ${cm(down(sy0)) - 8}V${cm(down(level ? sy1 : sy0 + (seen - 1) * going)) + 10}m-9 13l9 -13l9 13`} strokeWidth={2} />
        </g>
        {level === 1 && HOME.skylights.map((o) => {
          const run = Math.cos((HOME.pitch * Math.PI) / 180);
          return <path key={o.x[0]} d={rect(o.x[0], DEEP / 2 - o.slope[1] * run, o.x[1], DEEP / 2 - o.slope[0] * run)} fill="none" stroke={INK} strokeWidth={1.4} strokeDasharray="9 6" />;
        })}
        {floor.rooms.map((item) => {
          const [x0, y0, x1, y1] = item.box;
          const small = area(item) < 6;
          const [x, y] = item.name === "Hall" || item.name === "Landing" ? [6.24, 3.2] : item.name === "Kitchen" ? [8.3, 3.42] : item.name === "Toilet" ? [7.55, 5.45] : item.name === "Living room" ? [3.2, 1.35] : item.name === "Bedroom" ? [2.4, 2.35] : item.name === "Small bedroom" ? [8.9, 2.2] : item.name === "Bathroom" ? [8.55, 5.35] : [(x0 + x1) / 2, (y0 + y1) / 2 - 0.15];
          const narrow = x1 - x0 < 2.2;
          return <text key={item.name} x={cm(x)} y={cm(down(y))} textAnchor="middle" fontSize={small || narrow ? 17 : 24} fontWeight={600} fill={INK} stroke={PAPER} strokeWidth={6} paintOrder="stroke" strokeLinejoin="round">{item.name}<tspan x={cm(x)} dy={small || narrow ? 20 : 27} fontWeight={400} fontSize={small || narrow ? 15 : 19}>{area(item).toFixed(1)} m²</tspan></text>;
        })}
        <g stroke="var(--accent)" fill="var(--accent)" strokeWidth={2.4}>
          <path d={`M${cm(CUT)} -40v34M${cm(CUT)} ${cm(DEEP) + 6}v32`} />
          {[-40, cm(DEEP) + 38].map((y) => <g key={y}><path d={`M${cm(CUT)} ${y - 8}l-20 8l20 8z`} stroke="none" /><text x={cm(CUT) + 9} y={y + 8} fontSize={24} fontWeight={700} stroke="none">A</text></g>)}
        </g>
        <Chain flat stops={[0, ...south, WIDE]} at={DEEP + 0.72} />
        <Chain flat stops={[0, WIDE]} at={DEEP + 1.14} />
        <Chain stops={[0, ...[...new Set(west)].sort((a, b) => a - b).filter((value, i, all) => i === 0 || value - all[i - 1] > 0.2), DEEP]} at={-0.45} flip={down} />
        <Chain stops={[0, DEEP]} at={-0.92} flip={down} />
        <g transform={`translate(${cm(WIDE) + 62} ${cm(DEEP) - 30})`} stroke={INK} fill="none" strokeWidth={1.8}><circle r={30} /><path d="M0 -44L13 24L0 13L-13 24Z" fill={INK} /><text y={-52} textAnchor="middle" fontSize={20} fontWeight={600} fill={INK} stroke="none">N</text></g>
        <Scale y={cm(DEEP) + 168} />
      </g>
    </svg>
  );
}

const Scale = ({ y }: { y: number }) => <g transform={`translate(0 ${y})`} fill={INK} stroke={INK} strokeWidth={1.4}><rect width={100} height={8} /><rect x={100} width={100} height={8} fill="none" /><rect x={200} width={300} height={8} /><g stroke="none" fontSize={17}><text x={0} y={30}>0</text><text x={100} y={30} textAnchor="middle">1</text><text x={200} y={30} textAnchor="middle">2</text><text x={500} y={30} textAnchor="middle">5 metres</text></g></g>;

/** Heights in the margin of a section or a front. */
function Heights({ x, up }: { x: number; up: (value: number) => number }) {
  return <g stroke={INK} strokeWidth={1.4}>{([[0, "Floor"], [HOME.upper, "First floor"], [HOME.eaves, "Eaves"], [RIDGE, "Ridge"]] as const).map(([value, name]) => <g key={name}><path d={`M${cm(x) - 34} ${up(value)}h150m-138 0l-9 -13h18z`} fill={INK} /><text x={cm(x) + 4} y={up(value) - 9} fontSize={25} fontWeight={600} fill={INK} stroke="none">{value ? `+${metres(value)}` : "±0.00"}</text><text x={cm(x) + 4} y={up(value) + 25} fontSize={20} fill={INK} stroke="none">{name}</text></g>)}</g>;
}
/** Someone to measure the house against, 1.72 m tall. */
const Person = ({ x, y }: { x: number; y: number }) => <path transform={`translate(${x} ${y})`} fill={INK} opacity={0.85} d="M-9 0L-11 -52L-15 -92Q-20 -120 -14 -136Q-8 -146 0 -146Q9 -146 14 -136Q20 -118 15 -88L11 -52L10 0H2L0 -50L-2 0ZM0 -149a11.5 11.5 0 1 1 .1 0z" />;
const ROOF = 0.3 / Math.cos((HOME.pitch * Math.PI) / 180);
const OVER = 0.32;

function Glazing({ o, z, along, up }: { o: Opening; z: number; along: (value: number) => number; up: (value: number) => number }) {
  const [a, b] = [along(o.from), along(o.to)].sort((p, q) => p - q);
  const [top, foot] = [up(z + o.head), up(z + o.sill)];
  return (
    <g stroke={INK} strokeWidth={2.6}>
      <rect x={a} y={top} width={b - a} height={foot - top} fill={o.door ? "var(--accent)" : "color-mix(in oklab, var(--foreground) 14%, var(--sheet))"} />
      <path d={Array.from({ length: o.parts - 1 }, (_, i) => `M${a + ((b - a) * (i + 1)) / o.parts} ${top}V${foot}`).join("")} />
      {!o.door && <path d={`M${a + 14} ${foot - 12}l${Math.min(b - a, foot - top) * 0.4} ${-Math.min(b - a, foot - top) * 0.4}`} strokeWidth={1} opacity={0.7} />}
    </g>
  );
}

function Front({ side }: { side: "S" | "E" }) {
  const up = (value: number) => 760 - value * 100;
  const long = side === "S" ? WIDE : DEEP;
  const along = (value: number) => value * 100;
  const slope = (value: number) => (side === "S" ? HOME.eaves : HOME.eaves + Math.min(value, DEEP - value) * TAN);
  const planks = Array.from({ length: Math.floor(long / 0.14) }, (_, i) => (i + 1) * 0.14);
  const low = HOME.eaves - OVER * TAN;
  return (
    <svg viewBox={side === "S" ? "-150 -90 1510 960" : "-370 -90 1510 960"} className="block w-full" role="img" aria-label={side === "S" ? "Drawing of the garden side" : "Drawing of the east side"}>
      <path d={side === "S" ? `M0 ${up(0)}V${up(HOME.eaves)}H1100V${up(0)}Z` : `M0 ${up(0)}V${up(HOME.eaves)}L${DEEP * 50} ${up(RIDGE)}L${DEEP * 100} ${up(HOME.eaves)}V${up(0)}Z`} fill={PAPER} stroke={INK} strokeWidth={3} />
      <path d={planks.map((p) => `M${along(p)} ${up(0)}V${up(slope(p))}`).join("")} stroke={INK} strokeWidth={0.8} opacity={0.45} />
      {FLOORS.map((floor, i) => floor.openings.filter((o) => o.side === side).map((o) => <Glazing key={`${i}${o.from}`} o={o} z={i * HOME.upper} along={along} up={up} />))}
      {side === "S" ? (
        <g stroke={INK} strokeWidth={3}>
          <path d={`M-14 ${up(low)}V${up(RIDGE + ROOF)}H1114V${up(low)}Z`} fill={PAPER} />
          <path d={Array.from({ length: 22 }, (_, i) => `M${-14 + (i + 1) * 49} ${up(low)}V${up(RIDGE + ROOF)}`).join("")} strokeWidth={1.1} />
          <path d={`M-18 ${up(low)}H1118v11H-18z`} fill={INK} />
        </g>
      ) : (
        <path d={`M${-OVER * 100} ${up(low)}L${DEEP * 50} ${up(RIDGE)}L${(DEEP + OVER) * 100} ${up(low)}V${up(low + ROOF)}L${DEEP * 50} ${up(RIDGE + ROOF)}L${-OVER * 100} ${up(low + ROOF)}Z`} fill={INK} />
      )}
      <path d={side === "S" ? `M419 ${up(RIDGE + ROOF)}V${up(RIDGE + 0.95)}h22V${up(RIDGE + ROOF)}M413 ${up(RIDGE + 1)}h34` : `M409 ${up(RIDGE + 0.1)}V${up(RIDGE + 0.95)}h22V${up(RIDGE - 0.1)}M403 ${up(RIDGE + 1)}h34`} fill={PAPER} stroke={INK} strokeWidth={3} />
      <Person x={side === "S" ? 520 : 60} y={up(0)} />
      <path d={`M-360 ${up(0)}H1300`} stroke={INK} strokeWidth={6} />
      <Heights x={long + 0.95} up={up} />
      <Chain flat stops={[0, long]} at={8.1} />
    </svg>
  );
}

/** Straight through the living room and the bedroom, looking west. */
function Section() {
  const up = (value: number) => 760 - value * 100;
  const low = HOME.eaves - OVER * TAN;
  const cutBy = (side: string, level: number) => FLOORS[level].openings.find((o) => o.side === side && o.from < CUT && o.to > CUT);
  const walls = (["S", "N"] as const).flatMap((side) => [0, 1].map((level) => {
    const x = side === "S" ? 0 : DEEP - T;
    const [z, top] = level ? [HOME.upper, HOME.eaves] : [0, HOME.clear];
    const o = cutBy(side, level);
    const inside = level ? HOME.eaves + T * TAN : top;
    const head = side === "S" ? `V${up(top)}L${cm(x + T)} ${up(inside)}` : `V${up(inside)}L${cm(x + T)} ${up(top)}`;
    return <g key={side + level}><path d={`M${cm(x)} ${up(z)}${head}V${up(z)}Z`} fill={INK} />{o && <><path d={`M${cm(x) - 1} ${up(z + o.head)}h${cm(T) + 2}V${up(z + o.sill)}h${-cm(T) - 2}Z`} fill={PAPER} /><path d={`M${side === "S" ? 10 : cm(DEEP) - 10} ${up(z + o.head)}V${up(z + o.sill)}`} stroke={INK} strokeWidth={6} /></>}</g>;
  }));
  const run = Math.cos((HOME.pitch * Math.PI) / 180);
  const light = HOME.skylights.find((o) => o.x[0] < CUT && o.x[1] > CUT)!;
  const hole = light.slope.map((value) => ({ x: (DEEP / 2 + value * run) * 100, y: up(RIDGE + ROOF - value * run * TAN) }));
  return (
    <svg viewBox="-370 -90 1510 960" className="block w-full" role="img" aria-label="Section through the living room and the bedroom">
      <path d={`M-360 ${up(0) + 14}H1000V900H-360Z`} fill="color-mix(in oklab, var(--foreground) 12%, var(--sheet))" />
      <path d={`M0 ${up(0)}V${up(HOME.eaves)}L${DEEP * 50} ${up(RIDGE)}L${DEEP * 100} ${up(HOME.eaves)}V${up(0)}Z`} fill={PAPER} />
      {FLOORS.map((floor, i) => floor.openings.filter((o) => o.side === "W").map((o) => <Glazing key={i} o={o} z={i * HOME.upper} along={(value) => value * 100} up={up} />))}
      <g fill={PAPER} stroke={INK} strokeWidth={2}>
        <path d={`M235 ${up(0.12)}h230v-60a10 10 0 0 0 -10 -10h-8v-14a10 10 0 0 0 -10 -10h-174a10 10 0 0 0 -10 10v14h-8a10 10 0 0 0 -10 10zM253 ${up(0.48)}h194M350 ${up(0.48)}v-34`} />
        <path d={`M292 ${up(0)}v-38h115v38M286 ${up(0.38)}h127`} />
        <path d={`M402 ${up(2.96)}v-28h215v28M402 ${up(3.24)}v-16q0 -8 9 -8h206v24M612 ${up(2.96)}v-86h6v86M560 ${up(3.48)}h50v14h-50z`} />
        <path d={`M575 ${up(0)}l5 -34h32v34M572 ${up(0.34)}q20 -80 42 0z`} />
      </g>
      {walls}
      <path d={`M0 ${up(HOME.clear)}H${DEEP * 100}V${up(HOME.upper)}H0Z`} fill={INK} />
      <path d={`M-10 ${up(0)}H${DEEP * 100 + 10}V${up(-0.3)}H-10Z`} fill={INK} />
      <path d={`M${-OVER * 100} ${up(low)}L${DEEP * 50} ${up(RIDGE)}L${(DEEP + OVER) * 100} ${up(low)}V${up(low + ROOF)}L${DEEP * 50} ${up(RIDGE + ROOF)}L${-OVER * 100} ${up(low + ROOF)}Z`} fill={INK} />
      <path d={`M${hole[0].x} ${hole[0].y - 3}L${hole[1].x} ${hole[1].y - 3}l${-0.3 * TAN * run * 100 - 3} ${0.3 * 100 * run + 8}L${hole[0].x - 0.3 * TAN * run * 100 - 3} ${hole[0].y + 0.3 * 100 * run + 5}Z`} fill={PAPER} />
      <path d={`M${hole[0].x} ${hole[0].y}L${hole[1].x} ${hole[1].y}`} stroke={INK} strokeWidth={6} />
      <Person x={200} y={up(HOME.upper)} />
      <Person x={-190} y={up(0) + 14} />
      <path d={`M-360 ${up(0) + 14}H0M660 ${up(0) + 14}H1000`} stroke={INK} strokeWidth={5} />
      <g fontSize={24} fontWeight={600} fill={INK} textAnchor="middle" stroke={PAPER} strokeWidth={6} paintOrder="stroke"><text x={545} y={up(2.05)}>Living room</text><text x={330} y={up(5.85)}>Bedroom</text></g>
      <Heights x={DEEP + 0.95} up={up} />
      <Chain flat stops={[0, DEEP]} at={8.55} />
    </svg>
  );
}

export function Drawing({ sheet, room, onRoom }: { sheet: Sheet; room: number; onRoom: (index: number) => void }) {
  if (sheet === "section") return <Section />;
  if (sheet === "south" || sheet === "east") return <Front side={sheet === "south" ? "S" : "E"} />;
  return <Plan level={sheet === "ground" ? 0 : 1} room={room} onRoom={onRoom} />;
}
