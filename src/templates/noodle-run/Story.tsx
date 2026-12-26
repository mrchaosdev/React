import type { Bowl } from "./menu";
import { arrives, minutes } from "./menu";
import { C, Cutout, Dots, Photo } from "./Art";
import { Balloon, Caption, Column, INK, Panel, Sfx, u } from "./parts";

/** 1:47 am. Nothing in the fridge. */
export function Hungry() {
  return (
    <>
      <Panel id="story" w={62} bg={INK} label="The story starts" photo={<Photo name="fridge" />}>
        <Caption left={3} top={3} width={26}>1:47 in the morning. You open the fridge again.</Caption>
        <Balloon left={33} top={24} width={24} tail="down-left">One lemon. Same as last time.</Balloon>
      </Panel>
      <Column>
        <Panel w={46} h={48} bg={INK} photo={<Photo name="teeth" at="50% 45%" />}>
          <Sfx left={2.5} top={3.5} size={10.5} color={C.broth} turn={-5}>GRROWL</Sfx>
          <Caption right={3} bottom={3} width={22}>That was your stomach.</Caption>
        </Panel>
        <Panel w={46} h={36} bg={C.dusk} art={<Dots id="ph" color={C.night} w={460} h={360} />}>
          <Balloon left={3} top={4} width={24} tail="down-left">Hello, are you still open?</Balloon>
          <Balloon left={18} top={19} width={24} tail="down-right" late>Till four, love. What do you want?</Balloon>
        </Panel>
      </Column>
    </>
  );
}

const SLICES = [
  { name: "pot", at: "42% 50%", shape: "polygon(0 0, 100% 0, 78% 100%, 0 100%)", left: 0, width: 38 },
  { name: "raw", at: "38% 60%", shape: "polygon(22% 0, 100% 0, 80% 100%, 0 100%)", left: 31.5, width: 38 },
  { name: "pour", at: "52% 50%", shape: "polygon(20% 0, 100% 0, 100% 100%, 0 100%)", left: 63.5, width: 42.5 },
];

/** One bowl being made: the stock, the raw beef, the hot broth on top. */
export function Kitchen({ bowl }: { bowl: Bowl }) {
  return (
    <section aria-label="In the kitchen" data-panel="" className="relative shrink-0" style={{ width: u(106), height: u(86) }}>
      {SLICES.map(({ name, at, shape, left, width }) => (
        <div key={name} className="absolute inset-y-0" style={{ left: u(left), width: u(width), background: INK, clipPath: shape }}>
          <div className="absolute overflow-hidden" style={{ inset: u(0.6), clipPath: shape }}><Photo name={name} at={at} /></div>
        </div>
      ))}
      <Sfx left={3} top={52} size={9.5} color={C.paper} turn={-7}>BLUB</Sfx>
      <Sfx left={40} top={9} size={10} color={C.broth} turn={6}>SLAP</Sfx>
      <Sfx left={74} top={42} size={9.5} color={C.paper} turn={-8}>GLUG</Sfx>
      <Caption left={2.5} top={2.5} width={24}>The bones went in at noon.</Caption>
      <Caption right={2.5} bottom={2.5} width={26}>Your {bowl.name.replace(/^(?!Hue)./, (letter) => letter.toLowerCase())} takes seven minutes.</Caption>
    </section>
  );
}

/** City, dog, rain, the gap between panels, and the door. The moped is drawn on top of all of it. */
export function Ride({ km, name }: { km: number; name: string }) {
  return (
    <>
      <Panel id="ride" w={114} bg={C.night} label="Across town" photo={<Photo name="street" at="50% 100%" />}>
        <Caption left={3} top={3} width={27}>{km.toFixed(1)} km to {name ? `${name}’s` : "your"} place. The soup is tied on with string.</Caption>
        <Balloon left={70} top={5} width={27} tail="down-left">Soup first. Red lights also first.</Balloon>
        <Sfx left={66} top={66} size={10} color={C.paper} turn={-4}>PUTPUTPUT</Sfx>
      </Panel>
      <div data-mark="dog">
        <Panel w={84} bg={C.broth} label="The dog on Mill Lane" art={<><Dots id="dg" color={C.chili} w={840} h={860} /><g stroke={C.paper} strokeWidth="10">{[90, 190, 300, 420, 540, 660].map((y, i) => <path key={y} d={`M${(i * 173) % 400} ${y}h${260 + i * 30}`} />)}</g></>}>
          <Caption left={3} top={3} width={25}>The dog on Mill Lane also likes beef.</Caption>
          <Sfx left={42} top={8} size={15} color={C.chili} turn={-8}>WOOF</Sfx>
          <Sfx left={15} top={18} size={9} color={C.paper} turn={5}>WOOF</Sfx>
          <div data-dog="" className="absolute" style={{ left: 0, bottom: u(-5), width: u(50), height: u(48) }}><Cutout name="dog" left={0} top={0} width={50} /></div>
        </Panel>
      </div>
      <Panel w={104} bg={INK} label="Rain" photo={<Photo name="rain" at="60% 60%" />}
        art={<g className="nr-rain" stroke={C.paper} strokeWidth="5">{Array.from({ length: 46 }, (_, i) => <path key={i} d={`M${(i * 157) % 1160} ${((i * 211) % 1000) - 120}l-20 62`} />)}</g>}>
        <Caption left={3} top={16} width={27}>Then it rains. That costs you nothing extra.</Caption>
        <Sfx left={62} top={58} size={11} color={C.dusk} turn={-5}>SPLOSH</Sfx>
      </Panel>
      <div data-mark="gap" className="relative shrink-0" style={{ width: u(52), height: u(86) }}>
        <p data-pop="" className="nr-pop nr-big absolute text-center" style={{ left: u(4), right: u(4), top: u(4), fontSize: u(6), lineHeight: 1.02, color: INK }}>Mind the gap between the panels</p>
        <Sfx left={14} bottom={9} size={9} color={C.broth} turn={-6}>BOING</Sfx>
      </div>
      <Panel w={76} bg={C.chili} label="At the door" photo={<Photo name="door" at="50% 100%" />}>
        <Caption left={3} top={3} width={25}>{arrives(km)} am. That is {minutes(km)} minutes, door to door.</Caption>
        <Sfx left={44} top={9} size={9} color={C.broth} turn={-5}>KNOCK</Sfx>
        <Sfx left={44} top={19} size={9} color={C.broth} turn={4}>KNOCK</Sfx>
        <span className="absolute text-center font-bold" style={{ left: u(55), top: u(38), minWidth: u(14), padding: u(0.8), background: "#fff", border: `${u(0.45)} solid ${INK}` }}>{name || "Your name"}</span>
      </Panel>
    </>
  );
}

const REACTIONS = [
  { bg: C.broth, burst: "#ffd37a", sound: "SLUUURP", line: "Oh. Oh, that is good." },
  { bg: "#ff9d3b", burst: C.broth, sound: "SLUUURP", line: "Good. Warm. Very good." },
  { bg: C.chili, burst: "#ff8a4c", sound: "SNIFFLE", line: "I am not crying. It is the soup." },
  { bg: INK, burst: C.chili, sound: "FWAAAH", line: "I can see through time." },
];

export function Slurp({ heat, name }: { heat: number; name: string }) {
  const mood = REACTIONS[heat];
  return (
    <>
      <Panel w={64} bg={C.leaf} label="The handover" photo={<Photo name="full" at="60% 50%" />}>
        <Balloon left={4} top={4} width={27} tail="down-left">Evening{name ? `, ${name}` : ""}. Careful, it is full.</Balloon>
      </Panel>
      <Panel w={116} bg={mood.bg} label="The first mouthful" art={<path d={burst(560, 470, 1000, 300, 34)} fill={mood.burst} stroke="none" />}>
        <Cutout name="slurp" className={heat > 1 ? "nr-shake" : undefined} left={24} top={18} width={74} turn={-4} />
        <Sfx left={4} top={5} size={18} color={heat === 3 ? C.broth : C.paper} turn={-7}>{mood.sound}</Sfx>
        <Balloon left={84} top={7} width={27} tail="down-left" late>{mood.line}</Balloon>
      </Panel>
    </>
  );
}

function burst(cx: number, cy: number, far: number, near: number, points: number) {
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? near : far;
    const a = (i / (points * 2)) * Math.PI * 2;
    d += `${i ? "L" : "M"}${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
  }
  return `${d}Z`;
}
