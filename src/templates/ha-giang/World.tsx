import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  BackSide, BoxGeometry, Color, ConeGeometry, CylinderGeometry, DodecahedronGeometry, type DirectionalLight, type Group, type HemisphereLight, type InstancedMesh, MathUtils, Object3D, type PerspectiveCamera, PlaneGeometry, ShaderMaterial, Vector3, type BufferGeometry, type Material,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { LENGTH, along, buildLand, ground, heading, roadX, roadY, scatter, twin, type Spot } from "./land";
import { STOPS } from "./places";

const BIKE = `${import.meta.env.BASE_URL}models/bike.glb`;
useGLTF.preload(BIKE);

const uniforms = {
  uTime: { value: 0 },
  uNight: { value: 0 },
  uHaze: { value: 1 },
  uTop: { value: new Color() },
  uLow: { value: new Color() },
  uFog: { value: new Color() },
  uSun: { value: new Color() },
  uField: { value: new Color() },
  uSunDir: { value: new Vector3(0, 1, 0) },
  uBike: { value: new Vector3() },
  uAhead: { value: new Vector3(0, 0, -1) },
};

const HAZE = /* glsl */ `
  uniform vec3 uFog, uLow, uSun, uSunDir;
  uniform float uNight, uHaze;
  vec3 haze(vec3 colour, vec3 world) {
    vec3 ray = world - cameraPosition;
    float away = length(ray);
    // thicker in the valleys, thinner on the tops
    float amount = 1.0 - exp(-pow(away * 0.0062 * uHaze, 1.55));
    amount *= mix(1.0, 0.72, smoothstep(10.0, 90.0, world.y));
    float glow = pow(max(dot(ray / away, uSunDir), 0.0), 6.0) * (1.0 - uNight);
    return mix(colour, mix(uFog, uSun, glow * 0.55), clamp(amount, 0.0, 1.0));
  }`;

const landMaterial = () => new ShaderMaterial({
  uniforms,
  vertexShader: /* glsl */ `
    attribute vec2 road; attribute vec4 kind;
    varying vec2 vRoad; varying vec3 vWorld, vNormal2; varying vec4 vKind;
    void main() {
      vRoad = road; vKind = kind; vWorld = position; vNormal2 = normal;
      gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 uTop, uField, uBike, uAhead; uniform float uTime;
    varying vec2 vRoad; varying vec3 vWorld, vNormal2; varying vec4 vKind;
    ${HAZE}
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
    }
    void main() {
      vec3 n = normalize(vNormal2);
      float side = abs(vRoad.x);
      float steep = 1.0 - n.y;
      float patchy = noise(vWorld.xz * 0.045);
      float fine = noise(vWorld.xz * 0.6);

      // rice terraces: every step has a dark bank and a flat field
      float level = vWorld.y / 2.1 + noise(vWorld.xz * 0.09) * 0.5;
      float width = max(fwidth(level), 0.001);
      float bank = 1.0 - smoothstep(0.16, 0.16 + width * 1.5, fract(level));
      bank *= 1.0 - smoothstep(0.35, 0.9, width);
      float seed = hash(vec2(floor(level), floor(vWorld.z * 0.02)));
      vec3 crop = mix(uField, uField * vec3(1.18, 1.12, 0.72), seed);
      vec3 wet = mix(uTop, uLow, 0.55);
      crop = mix(crop, wet, step(0.72, seed) * 0.75);
      vec3 field = mix(crop, uField * 0.42, bank);

      vec3 rock = mix(vec3(0.43, 0.45, 0.46), vec3(0.62, 0.61, 0.57), patchy);
      // limestone breaks into upright grooves
      float groove = noise(vec2((vWorld.x + vWorld.z) * 0.5, vWorld.y * 0.09)) * 0.7 + noise(vec2((vWorld.x - vWorld.z) * 1.3, vWorld.y * 0.2)) * 0.3;
      rock *= 0.72 + 0.2 * smoothstep(0.4, 0.44, groove) + 0.16 * smoothstep(0.58, 0.62, groove);
      vec3 bush = mix(uField * 0.5, vec3(0.16, 0.3, 0.2), 0.55) * (0.8 + fine * 0.5);

      float grit = (fine - 0.5) * 0.09 + (patchy - 0.5) * 0.2;
      float farm = smoothstep(0.35, 0.33, steep + grit) * smoothstep(5.6, 5.8, side + fine * 2.0);
      vec3 colour = mix(bush, field, farm * smoothstep(0.42, 0.46, vKind.x + grit * 2.0));
      float bare = smoothstep(0.4, 0.43, steep + grit * 1.6);
      colour = mix(colour, rock, bare * smoothstep(0.1, 0.5, vKind.y + steep * 0.4));

      colour = mix(colour, uField * (0.82 + 0.2 * step(0.5, fine)), smoothstep(0.4, 0.6, vKind.w));

      vec3 sunny = mix(vec3(1.0), uSun, 0.6);
      float lit = max(dot(n, uSunDir), 0.0);
      // three flat tones, like a screen print
      float tone = smoothstep(0.1, 0.16, lit) * 0.5 + smoothstep(0.5, 0.58, lit) * 0.5;
      vec3 shade = mix(uTop, vec3(0.62), 0.45) * 0.78;
      vec3 light = mix(shade, sunny * 1.18, mix(lit, tone, 0.65));
      light = mix(light, uTop * 1.3 + 0.1, uNight * 0.85);
      colour *= light;

      // river
      float ripple = noise(vWorld.xz * vec2(0.5, 0.16) + uTime * 0.35);
      vec3 water = mix(vec3(0.05, 0.5, 0.47), vec3(0.2, 0.72, 0.62), ripple) * mix(vec3(1.0), light, 0.5);
      water = mix(water, uSun, smoothstep(0.78, 0.86, ripple) * 0.5);
      colour = mix(colour, water, smoothstep(0.45, 0.55, vKind.z));
      float edge = max(fwidth(side), 0.02);
      if (side < 3.6) {
        vec3 tar = vec3(0.23, 0.235, 0.25) * (0.92 + fine * 0.14);
        vec3 paint = vec3(0.93, 0.91, 0.84);
        float dash = step(0.42, fract(vRoad.y / 7.0));
        tar = mix(tar, paint, (1.0 - smoothstep(0.07, 0.07 + edge, side)) * dash);
        tar = mix(tar, paint, 1.0 - smoothstep(0.05, 0.05 + edge, abs(side - 2.5)));
        vec3 dust = mix(uField, vec3(0.62, 0.52, 0.4), 0.75);
        colour = mix(tar, dust, smoothstep(2.72, 2.72 + edge, side)) * mix(light, vec3(dot(light, vec3(0.333))), 0.35);
      }

      // headlamp
      vec3 to = vWorld - uBike;
      float reach = length(to);
      float beam = smoothstep(0.86, 0.99, dot(to / max(reach, 0.001), uAhead)) * smoothstep(46.0, 2.0, reach);
      colour += vec3(1.0, 0.8, 0.5) * beam * uNight * 0.75 * (0.35 + colour);

      gl_FragColor = vec4(haze(colour, vWorld), 1.0);
      #include <colorspace_fragment>
    }`,
});

const skyMaterial = () => new ShaderMaterial({
  uniforms,
  side: BackSide,
  depthWrite: false,
  vertexShader: /* glsl */ `
    varying vec3 vRay;
    void main() { vRay = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }`,
  fragmentShader: /* glsl */ `
    uniform vec3 uTop, uLow, uFog, uSun, uSunDir; uniform float uNight, uTime;
    varying vec3 vRay;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
    }
    void main() {
      vec3 ray = normalize(vRay);
      float up = ray.y;
      vec3 colour = mix(uLow, uTop, smoothstep(0.0, 0.55, up));
      float sun = dot(ray, uSunDir);
      float day = 1.0 - uNight;
      colour = mix(colour, uSun, pow(max(sun, 0.0), 10.0) * 0.5 * day);
      float disc = smoothstep(0.9975, 0.998, sun);
      colour = mix(colour, mix(uSun, vec3(1.0, 0.98, 0.9), 0.6), disc);
      // long flat clouds
      vec2 drift = ray.xz / (up + 0.18);
      float cloud = noise(drift * vec2(0.9, 3.2) + uTime * 0.008) * 0.65 + noise(drift * vec2(2.4, 7.0)) * 0.35;
      colour = mix(colour, mix(uLow, vec3(1.0), 0.35 * day), smoothstep(0.56, 0.66, cloud) * smoothstep(0.03, 0.2, up) * mix(0.55, 0.12, uNight));
      vec2 net = vec2(atan(ray.x, ray.z) * 60.0, up * 70.0);
      vec2 grid = floor(net);
      vec2 spot = fract(net) - 0.3 - 0.4 * vec2(hash(grid + 1.0), hash(grid + 2.0));
      colour += step(0.9, hash(grid)) * smoothstep(0.075, 0.03, length(spot)) * uNight * smoothstep(0.1, 0.35, up) * (0.4 + 0.6 * hash(grid + 4.0));
      // mountains behind mountains
      float turn = atan(ray.x, -ray.z) * 9.0;
      for (int i = 0; i < 3; i++) {
        float f = float(i);
        float ridge = 0.13 - f * 0.036 + (noise(vec2(turn * (0.8 + f * 0.7) + f * 17.0, f)) - 0.4) * 0.12 + noise(vec2(turn * 4.0 + f * 5.0, 3.0)) * 0.02;
        colour = mix(colour, mix(uFog, uTop, 0.42 - f * 0.17), smoothstep(ridge + 0.002, ridge - 0.002, up));
      }
      gl_FragColor = vec4(colour, 1.0);
      #include <colorspace_fragment>
    }`,
});

/** Trees, houses and stones share one small shader, so they sink into the same haze as the land. */
const thingMaterial = (lamp = 0) => new ShaderMaterial({
  uniforms: { ...uniforms, uLamp: { value: lamp } },
  vertexShader: /* glsl */ `
    varying vec3 vWorld, vNormal2, vTint;
    void main() {
      vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
      vWorld = world.xyz; vNormal2 = normalize(mat3(instanceMatrix) * normal); vTint = vec3(1.0);
      #ifdef USE_INSTANCING_COLOR
        vTint = instanceColor;
      #endif
      gl_Position = projectionMatrix * viewMatrix * world;
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 uTop; uniform float uLamp;
    varying vec3 vWorld, vNormal2, vTint;
    ${HAZE}
    void main() {
      float lit = smoothstep(0.05, 0.2, dot(normalize(vNormal2), uSunDir));
      vec3 light = mix(mix(uTop, vec3(0.62), 0.45) * 0.8, mix(vec3(1.0), uSun, 0.6) * 1.12, lit);
      light = mix(light, uTop * 1.3 + 0.1, uNight * 0.85);
      vec3 colour = mix(vTint * light, vTint, uLamp * smoothstep(0.2, 0.5, uNight));
      if (uLamp > 0.5) colour = mix(vTint * 0.16, colour, smoothstep(0.2, 0.5, uNight));
      gl_FragColor = vec4(haze(colour, vWorld), 1.0);
      #include <colorspace_fragment>
    }`,
});

type Things = { spots: Spot[]; tint: (spot: Spot, i: number) => string; lift?: number; stretch?: [number, number, number]; lamp?: boolean };
function Scatter({ spots, tint, geometry, material, lift = 0, stretch = [1, 1, 1] }: Things & { geometry: BufferGeometry; material: Material }) {
  const mesh = useRef<InstancedMesh>(null);
  useEffect(() => {
    const node = new Object3D();
    const colour = new Color();
    for (const [i, spot] of spots.entries()) {
      node.position.set(spot.x, spot.y + lift * spot.size, spot.z);
      node.rotation.y = spot.turn;
      node.scale.set(stretch[0] * spot.size, stretch[1] * spot.size, stretch[2] * spot.size);
      node.updateMatrix();
      mesh.current!.setMatrixAt(i, node.matrix);
      mesh.current!.setColorAt(i, colour.set(tint(spot, i)));
    }
    mesh.current!.instanceMatrix.needsUpdate = true;
    mesh.current!.instanceColor!.needsUpdate = true;
    mesh.current!.computeBoundingSphere();
  }, [lift, spots, stretch, tint]);
  return <instancedMesh ref={mesh} args={[geometry, material, spots.length]} frustumCulled={false} />;
}

const WALLS = ["#d9a862", "#c98f4e", "#e4c28a", "#b9793f"];
const LEAVES = ["#2f6b46", "#3a7a45", "#28593f", "#4a8a4a"];
const wallTint = (_: Spot, i: number) => WALLS[i % 4];
const roofTint = (_: Spot, i: number) => (i % 3 ? "#4b4a52" : "#5d4a45");
const leafTint = (_: Spot, i: number) => LEAVES[i % 4];
const rockTint = (_: Spot, i: number) => ["#7d8387", "#94979a", "#6c7276"][i % 3];
const lampTint = () => "#ffc96b";
const postTint = () => "#f4f1e6";
const capTint = () => "#d8352a";
const WALL: [number, number, number] = [3.4, 1.9, 2.4];
const ROOF: [number, number, number] = [3.1, 1.5, 2.3];
const TREE: [number, number, number] = [1.3, 5.2, 1.3];
const WINDOW: [number, number, number] = [3.46, 0.6, 1.5];
const STONE: [number, number, number] = [1.7, 1.2, 1.3];
const POST: [number, number, number] = [0.22, 0.75, 0.22];
const CAP: [number, number, number] = [0.23, 0.2, 0.23];

function Scenery() {
  const kit = useMemo(() => {
    const roof = new ConeGeometry(0.9, 1, 4);
    roof.rotateY(Math.PI / 4);
    const posts: Spot[] = [];
    for (let s = 6; s < LENGTH + 200; s += 11) posts.push({ x: roadX(s) + 3.35 * Math.hypot(1, Math.tan(heading(s))), y: roadY(s), z: -s, turn: -heading(s), size: 1, s });
    return {
      box: new BoxGeometry(1, 1, 1),
      roof,
      // three skirts of branches, one above the other
      pine: mergeGeometries([[1, 0.5, 0.05], [0.78, 0.46, 0.3], [0.5, 0.42, 0.57]].map(([wide, tall, up]) => new ConeGeometry(wide, tall, 7).translate(0, up - 0.25, 0)))!,
      stone: new DodecahedronGeometry(0.7, 0),
      round: new CylinderGeometry(0.4, 0.5, 1, 6),
      plain: thingMaterial(),
      lamp: thingMaterial(1),
      posts,
      houses: scatter(1500, 11, 9, 60, (s) => along("village", s) ** 2 * 0.42, 0.4),
      pines: scatter(5200, 23, 11, 110, (s, d) => ((s < 130 && Math.abs(d) < 34) || twin(s, d) > 0 ? 0 : 0.05 + along("pine", s) * 0.9), 1.1),
      rocks: scatter(1600, 37, 5, 50, (s) => along("karst", s) * 0.55, 0.9),
    };
  }, []);
  useEffect(() => () => {
    for (const item of [kit.box, kit.roof, kit.pine, kit.stone, kit.round, kit.plain, kit.lamp]) item.dispose();
  }, [kit]);
  return (
    <>
      <Scatter geometry={kit.box} material={kit.plain} spots={kit.houses} tint={wallTint} lift={0.8} stretch={WALL} />
      <Scatter geometry={kit.box} material={kit.lamp} spots={kit.houses} tint={lampTint} lift={0.85} stretch={WINDOW} />
      <Scatter geometry={kit.roof} material={kit.plain} spots={kit.houses} tint={roofTint} lift={2.45} stretch={ROOF} />
      <Scatter geometry={kit.pine} material={kit.plain} spots={kit.pines} tint={leafTint} lift={2.4} stretch={TREE} />
      <Scatter geometry={kit.stone} material={kit.plain} spots={kit.rocks} tint={rockTint} lift={0.35} stretch={STONE} />
      <Scatter geometry={kit.round} material={kit.plain} spots={kit.posts} tint={postTint} lift={0.37} stretch={POST} />
      <Scatter geometry={kit.round} material={kit.plain} spots={kit.posts} tint={capTint} lift={0.8} stretch={CAP} />
    </>
  );
}

/** Where the camera sits for each stop: behind, to the side and above the bike, and how far ahead it looks. */
const SHOTS = [
  { back: 8.5, side: 3, up: 2.5, ahead: 24, lift: 1.6, aside: -1, haze: 0.85 },
  { back: 11, side: -2.5, up: 6.4, ahead: 30, lift: -1, aside: 12, haze: 0.7 },
  { back: 7.5, side: -2.2, up: 2.3, ahead: 22, lift: 1.4, aside: 0, haze: 0.85 },
  { back: 9, side: 3.4, up: 3.2, ahead: 28, lift: 3, aside: -2, haze: 0.7 },
  { back: 27, side: -4, up: 12, ahead: 66, lift: -8, aside: 21, haze: 0.42 },
  { back: 9.5, side: -2.4, up: 3.4, ahead: 26, lift: 1.6, aside: 0, haze: 0.8 },
  { back: 7.5, side: 2.2, up: 2.3, ahead: 24, lift: 2, aside: 0, haze: 0.8 },
];

export type WorldProps = {
  /** Where the page says the bike should be, 0 to 1. */
  goal: RefObject<number>;
  /** Written back every frame for the dials: position and speed. */
  ride: RefObject<{ at: number; speed: number }>;
  calm: boolean;
  onReady: () => void;
};

function Ride({ goal, ride, calm, onReady }: WorldProps) {
  const { scene } = useGLTF(BIKE);
  const { camera } = useThree();
  const holder = useRef<Group>(null);
  const flag = useRef<Group>(null);
  const sun = useRef<DirectionalLight>(null);
  const fill = useRef<HemisphereLight>(null);
  const look = useRef({ pointer: 0, turn: 0, lean: 0, first: true });

  const { land, landMat, skyMat, bike, wheels, steer, rider } = useMemo(() => {
    const landMat = landMaterial();
    const bike = scene.clone(true);
    return {
      land: buildLand(), landMat, skyMat: skyMaterial(), bike,
      wheels: ["Wheel_Front", "Wheel_Rear"].map((name) => bike.getObjectByName(name)!),
      steer: bike.getObjectByName("Steer")!, rider: bike.getObjectByName("Rider")!,
    };
  }, [scene]);
  useEffect(() => {
    onReady();
    return () => {
      land.dispose();
      landMat.dispose();
      skyMat.dispose();
    };
  }, [land, landMat, onReady, skyMat]);
  useEffect(() => {
    const move = (event: PointerEvent) => {
      if (event.pointerType === "mouse") look.current.pointer = event.clientX / window.innerWidth - 0.5;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  const tmp = useMemo(() => ({ a: new Color(), b: new Color(), eye: new Vector3(), aim: new Vector3() }), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const now = ride.current;
    const view = look.current;
    const before = now.at;
    now.at = calm || view.first ? goal.current : MathUtils.damp(now.at, goal.current, 3.4, dt);
    view.first = false;
    const moved = (now.at - before) * LENGTH;
    now.speed = MathUtils.damp(now.speed, Math.abs(moved) / Math.max(dt, 0.001), 6, dt);

    const s = now.at * LENGTH;
    const place = Math.min(STOPS.length - 1.0001, now.at * (STOPS.length - 1));
    const i = Math.floor(place);
    const mix = MathUtils.smootherstep(place - i, 0, 1);
    const [p, q] = [STOPS[i].sky, STOPS[i + 1].sky];
    for (const [name, key] of [["uTop", "top"], ["uLow", "low"], ["uFog", "fog"], ["uSun", "sun"], ["uField", "field"]] as const) uniforms[name].value.copy(tmp.a.set(p[key])).lerp(tmp.b.set(q[key]), mix);
    uniforms.uNight.value = MathUtils.lerp(p.night, q.night, mix);
    uniforms.uTime.value = calm ? 0 : state.clock.elapsedTime;
    const turn = MathUtils.lerp(p.turn, q.turn, mix);
    uniforms.uSunDir.value.set(Math.sin(turn), MathUtils.lerp(p.height, q.height, mix), -Math.cos(turn)).normalize();

    // the bike keeps to the right and leans into the bend
    const angle = heading(s);
    const bend = heading(s + 7) - heading(s - 1);
    view.lean = MathUtils.damp(view.lean, -bend * 0.75, 5, dt);
    const lane = 1.25;
    const x = roadX(s) + Math.cos(angle) * lane;
    const z = -s + Math.sin(angle) * lane;
    const y = roadY(s);
    const slope = Math.atan((roadY(s + 1.5) - roadY(s - 1.5)) / 3);
    const body = holder.current!;
    body.position.set(x, y + (calm ? 0 : Math.sin(s * 1.7) * 0.008), z);
    body.rotation.set(slope, -angle, view.lean, "YXZ");
    for (const wheel of wheels) wheel.rotation.x -= moved / 0.318;
    steer.rotation.y = -bend * 0.5;
    rider.rotation.z = view.lean * 0.25;
    uniforms.uAhead.value.set(Math.sin(angle), -0.07, -Math.cos(angle)).normalize();
    uniforms.uBike.value.set(x, y + 1, z);

    const [f, t] = [SHOTS[i], SHOTS[i + 1]];
    const shot = (key: keyof (typeof SHOTS)[0]) => MathUtils.lerp(f[key], t[key], mix);
    uniforms.uHaze.value = shot("haze");
    const lens = camera as PerspectiveCamera;
    const tall = state.size.width < state.size.height;
    const back = s - shot("back") * (tall ? 1.15 : 1);
    view.turn = MathUtils.damp(view.turn, calm ? 0 : view.pointer, 3, dt);
    const side = shot("side") * (tall ? 0.4 : 1) + view.turn * 3;
    tmp.eye.set(roadX(back) + side, 0, -back);
    const under = Math.abs(side) < 60 ? ground(back, side) : 0;
    tmp.eye.y = Math.max(roadY(back) + shot("up"), under + 1.6);
    const ahead = s + shot("ahead");
    const far = MathUtils.lerp(ahead, s, 0.35);
    // a narrow screen has to point at the bike, or it slides out of the side
    const towards = tall ? tmp.eye.x + ((x - tmp.eye.x) * (far - back)) / (-z - back) : MathUtils.lerp(roadX(ahead), x, 0.5);
    tmp.aim.set(towards + shot("aside") * (tall ? 0.4 : 1) + view.turn * 16, MathUtils.lerp(roadY(ahead), y, 0.5) + shot("lift"), -far);
    lens.position.copy(tmp.eye);
    lens.lookAt(tmp.aim);
    lens.fov = tall ? 58 : 44;
    lens.updateProjectionMatrix();

    sun.current!.position.copy(uniforms.uSunDir.value).multiplyScalar(20).add(body.position);
    sun.current!.target = body;
    sun.current!.color.copy(uniforms.uSun.value);
    sun.current!.intensity = 3.4 * (1 - uniforms.uNight.value * 0.85);
    fill.current!.color.copy(uniforms.uTop.value).lerp(tmp.a.set("#93a4ee"), uniforms.uNight.value * 0.7);
    fill.current!.groundColor.copy(uniforms.uFog.value);
    fill.current!.intensity = 2.3 + uniforms.uNight.value * 1.4;
    if (flag.current && !calm) flag.current.children[1].rotation.y = Math.sin(state.clock.elapsedTime * 2.2) * 0.22;
  });

  return (
    <>
      <mesh geometry={useMemo(() => new BoxGeometry(2, 2, 2, 1, 1, 1), [])} material={skyMat} frustumCulled={false} renderOrder={-1} />
      <mesh geometry={land} material={landMat} frustumCulled={false} />
      <Scenery />
      <directionalLight ref={sun} />
      <hemisphereLight ref={fill} />
      <group ref={holder}>
        <primitive object={bike} />
        <mesh rotation-x={-Math.PI / 2} position-y={0.02} scale={[0.5, 1.25, 1]}>
          <circleGeometry args={[1, 24]} />
          <meshBasicMaterial color="#0c1018" transparent opacity={0.38} depthWrite={false} />
        </mesh>
      </group>
      <Flag node={flag} />
    </>
  );
}

/** The flag tower at Lũng Cú, up on the left before Đồng Văn. */
function Flag({ node }: { node: RefObject<Group | null> }) {
  const at = useMemo(() => {
    const s = LENGTH * 0.545;
    return new Vector3(roadX(s) - 30, ground(s, -30), -s);
  }, []);
  const cloth = useMemo(() => new PlaneGeometry(4.8, 3.2).translate(2.4, 0, 0), []);
  return (
    <group ref={node} position={at}>
      <mesh position-y={5}><cylinderGeometry args={[0.1, 0.14, 16, 8]} /><meshStandardMaterial color="#e9e4d6" /></mesh>
      <group position-y={11.2}>
        <mesh geometry={cloth}><meshStandardMaterial color="#da251d" side={2} emissive="#da251d" emissiveIntensity={0.25} /></mesh>
        <mesh position={[2.4, 0, 0.03]}><circleGeometry args={[0.72, 5]} /><meshBasicMaterial color="#ffde00" side={2} /></mesh>
      </group>
      <mesh position-y={-1.5}><cylinderGeometry args={[1.3, 1.7, 5, 8]} /><meshStandardMaterial color="#cfc6b0" /></mesh>
    </group>
  );
}

export function World({ active, ...props }: WorldProps & { active: boolean }) {
  return (
    <Canvas frameloop={active ? "always" : "never"} dpr={[1, 1.5]} camera={{ fov: 44, near: 0.3, far: 900 }} gl={{ antialias: true, powerPreference: "high-performance" }}>
      <Suspense fallback={null}><Ride {...props} /></Suspense>
    </Canvas>
  );
}
