import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF, useTexture } from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import {
  AlwaysStencilFunc, BackSide, Color, DecrementWrapStencilOp, type DirectionalLight, DoubleSide, FrontSide, type Group, type HemisphereLight, IncrementWrapStencilOp, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, NotEqualStencilFunc, type PerspectiveCamera, Plane, PMREMGenerator, type PointLight, ReplaceStencilOp, type Texture, Vector3,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { DEEP, FLOORS, HOME, WIDE } from "./home";

const base = import.meta.env.BASE_URL;
const MODEL = `${base}models/home.glb`;
/** Soft shadows baked in Blender, one map per part of the model. */
const BAKED = ["ground-body", "ground-floor", "ground-fit", "first-body", "first-floor", "first-fit", "roof-body", "roof-fit", "site-body"];
const MAPS = BAKED.map((name) => `${base}images/home/ao-${name}.webp`);

export type Look = {
  /** How far each level is lifted, in metres. Above 14 it is gone. */
  first: number;
  roof: number;
  /** Cut the house at this distance from its west wall. */
  cut?: number;
  /** Camera direction in degrees, distance and the point it looks at (house metres: east, north, up). */
  turn: number;
  tilt: number;
  far: number;
  at: [number, number, number];
  room?: { floor: number; index: number };
};

/** Sun over Aarhus in the middle of May. x is east, y is up, z is south. */
export function sunAt(hour: number) {
  const [lat, tilt, turn] = [56.2, 18.8, (hour - 13.2) * 15].map(MathUtils.degToRad);
  return new Vector3(-Math.cos(tilt) * Math.sin(turn), Math.sin(lat) * Math.sin(tilt) + Math.cos(lat) * Math.cos(tilt) * Math.cos(turn), Math.cos(tilt) * Math.cos(turn) * Math.sin(lat) - Math.sin(tilt) * Math.cos(lat));
}
export const daylight = (hour: number) => MathUtils.smoothstep(sunAt(hour).y, -0.06, 0.3);

/** East, height, north, floor, reach. */
const LAMPS = [[1.2, 1.6, 4.6, 0, 5], [8.3, 1.5, 1.95, 0, 5], [5.9, 1.4, 4, 0, 2.9], [2, 1.2, 4.6, 1, 3], [8.6, 1.1, 1.8, 1, 2.6]];

function House({ look, hour, accent, controls }: { look: Look; hour: number; accent: string; controls: RefObject<{ target: Vector3; update: () => void } | null> }) {
  const { scene } = useGLTF(MODEL);
  const maps = useTexture(MAPS) as Texture[];
  const { camera, gl, scene: world, size, invalidate } = useThree();
  const calm = useReducedMotion() ?? false;
  const levels = useRef<Record<string, Group | null>>({});
  const sun = useRef<DirectionalLight>(null);
  const sky = useRef<HemisphereLight>(null);
  const lamps = useRef<(PointLight | null)[]>([]);
  const cap = useRef<Mesh>(null);
  const spot = useRef<Mesh>(null);
  const flight = useRef({ left: 0.001, first: true, key: "" });
  const now = useRef({ first: look.first, roof: look.roof, cut: WIDE + 1, hour, turn: look.turn, tilt: look.tilt, far: look.far, at: new Vector3() });
  const plane = useMemo(() => new Plane(new Vector3(-1, 0, 0), WIDE), []);

  const kit = useMemo(() => {
    const groups: Record<string, Mesh[]> = { Ground: [], First: [], Roof: [], Site: [] };
    const glow: MeshStandardMaterial[] = [];
    const panes: MeshStandardMaterial[] = [];
    const drop: { dispose: () => void }[] = [];
    scene.updateMatrixWorld(true);
    scene.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      // a node with several materials arrives as a group of meshes under the named one
      let owner: Mesh["parent"] = node;
      while (owner && !/^(Ground|First|Roof|Site)_/.test(owner.name)) owner = owner.parent;
      const [level, part] = (owner?.name ?? "Site_Fit").split("_");
      const material = (node.material as MeshStandardMaterial).clone();
      const map = maps[BAKED.indexOf(`${level}-${part}`.toLowerCase())];
      if (map) {
        map.flipY = false;
        map.channel = 0;
        map.needsUpdate = true;
        material.aoMap = map;
        material.aoMapIntensity = 1.15;
      }
      material.vertexColors = Boolean(node.geometry.attributes.color);
      material.shadowSide = DoubleSide;
      material.side = material.name === "Leaf" || part === "Fit" ? DoubleSide : FrontSide;
      if (material.name === "Glass") Object.assign(material, { transparent: true, opacity: 0.24, roughness: 0.03, metalness: 0.2, envMapIntensity: 2.2, depthWrite: false });
      if (material.name === "Glass") {
        material.emissive.set("#ff9a45");
        material.emissiveIntensity = 0;
        panes.push(material);
      }
      if (material.name === "Lamp") glow.push(material);
      if (level !== "Site") {
        material.clippingPlanes = [plane];
        material.clipShadows = true;
      }
      const mesh = new Mesh(node.geometry, material);
      mesh.applyMatrix4(node.matrixWorld);
      mesh.castShadow = material.name !== "Glass" && !(level === "Site" && part === "Body");
      mesh.receiveShadow = true;
      groups[level].push(mesh);
      drop.push(material);
      if (part === "Body" && level !== "Site") {
        // count the way in and out of every wall, so the cut can be filled in
        for (const [side, op] of [[BackSide, IncrementWrapStencilOp], [FrontSide, DecrementWrapStencilOp]] as const) {
          const count = new MeshBasicMaterial({ side, colorWrite: false, depthWrite: false, depthTest: false, stencilWrite: true, stencilFunc: AlwaysStencilFunc, stencilFail: op, stencilZFail: op, stencilZPass: op, clippingPlanes: [plane] });
          const ghost = new Mesh(node.geometry, count);
          ghost.applyMatrix4(node.matrixWorld);
          ghost.renderOrder = 1;
          groups[level].push(ghost);
          drop.push(count);
        }
      }
    });
    return { groups, glow, panes, drop };
  }, [maps, plane, scene]);
  useEffect(() => () => kit.drop.forEach((item) => item.dispose()), [kit]);

  useEffect(() => {
    gl.localClippingEnabled = true;
    const maker = new PMREMGenerator(gl);
    const room = maker.fromScene(new RoomEnvironment(), 0.04);
    world.environment = room.texture;
    return () => {
      world.environment = null;
      room.dispose();
      maker.dispose();
    };
  }, [gl, world]);

  // fly only when the view itself changes, so dragging is never fought
  const { turn, tilt, far } = look;
  const [ax, ay, az] = look.at;
  useEffect(() => {
    const key = [turn, tilt, far, ax, ay, az].join();
    const same = flight.current.key === key || !flight.current.key;
    flight.current.key = key;
    flight.current.left = same || calm ? 0.001 : 1.5;
    if (!same) {
      const eye = camera.position.clone().sub(controls.current?.target ?? now.current.at);
      Object.assign(now.current, { far: eye.length() / Math.max(1, 1.25 / (size.width / size.height)), tilt: MathUtils.radToDeg(Math.asin(eye.y / eye.length())), turn: MathUtils.radToDeg(Math.atan2(eye.x, eye.z)) });
      if (controls.current) now.current.at.copy(controls.current.target);
      while (now.current.turn - turn > 180) now.current.turn -= 360;
      while (now.current.turn - turn < -180) now.current.turn += 360;
    }
    invalidate();
  }, [ax, ay, az, calm, camera, controls, far, invalidate, size.height, size.width, tilt, turn]);
  useEffect(() => {
    invalidate();
    // the soft-shadow maps can reach the card a moment after the first frame
    const again = window.setTimeout(invalidate, 400);
    return () => window.clearTimeout(again);
  }, [hour, invalidate, look]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const state = now.current;
    const start = flight.current.first;
    let moving = false;
    const ease = (from: number, to: number, speed = 4) => {
      if (start || calm || Math.abs(from - to) < 0.002) return to;
      moving = true;
      return MathUtils.damp(from, to, speed, dt);
    };
    state.first = ease(state.first, look.first);
    state.roof = ease(state.roof, look.roof);
    state.cut = ease(state.cut, look.cut ?? WIDE + 0.6, 5);
    state.hour = ease(state.hour, hour, 8);
    for (const [name, lift] of [["First", state.first], ["Roof", state.roof]] as const) {
      const group = levels.current[name]!;
      group.position.y = lift;
      group.visible = lift < 13;
    }
    plane.constant = state.cut - WIDE / 2;
    cap.current!.visible = state.cut < WIDE;
    cap.current!.position.x = state.cut - WIDE / 2 - 0.004;

    const way = sunAt(state.hour);
    const day = daylight(state.hour);
    const low = 1 - MathUtils.smoothstep(way.y, 0.05, 0.6);
    sun.current!.position.copy(way).multiplyScalar(30);
    sun.current!.intensity = 4.6 * MathUtils.smoothstep(way.y, -0.02, 0.16);
    sun.current!.color.set("#fff3e0").lerp(new Color("#ff9a4d"), low * 0.8);
    sky.current!.intensity = 0.25 + day * 1.05;
    sky.current!.color.set("#33487f").lerp(new Color("#cfe2ff"), day);
    sky.current!.groundColor.set("#1b1c22").lerp(new Color("#b5a88c"), day);
    world.environmentIntensity = 0.1 + day * 0.42;
    const dark = 1 - MathUtils.smoothstep(way.y, 0, 0.22);
    for (const material of kit.glow) material.emissiveIntensity = dark * 3.2;
    for (const [i, lamp] of lamps.current.entries()) lamp!.intensity = dark * 14 * (LAMPS[i][3] && state.first > 13 ? 0 : 1);
    for (const pane of kit.panes) pane.emissiveIntensity = dark * 0.55;

    if (flight.current.left > 0) {
      flight.current.left -= dt;
      moving = true;
      const fly = (from: number, to: number) => (start || calm || flight.current.left <= 0 ? to : MathUtils.damp(from, to, 4.2, dt));
      state.turn = fly(state.turn, turn);
      state.tilt = fly(state.tilt, tilt);
      state.far = fly(state.far, far);
      state.at.set(fly(state.at.x, ax - WIDE / 2), fly(state.at.y, az), fly(state.at.z, DEEP / 2 - ay));
      const [t, u] = [MathUtils.degToRad(state.turn), MathUtils.degToRad(state.tilt)];
      const back = state.far * Math.max(1, 1.25 / (size.width / size.height));
      camera.position.set(Math.sin(t) * Math.cos(u), Math.sin(u), Math.cos(t) * Math.cos(u)).multiplyScalar(back).add(state.at);
      if (controls.current) {
        controls.current.target.copy(state.at);
        controls.current.update();
      } else (camera as PerspectiveCamera).lookAt(state.at);
    }
    if (look.room) {
      const [x0, y0, x1, y1] = FLOORS[look.room.floor].rooms[look.room.index].box;
      spot.current!.scale.set(ease(spot.current!.scale.x, x1 - x0, 9), ease(spot.current!.scale.y, y1 - y0, 9), 1);
      spot.current!.position.set(ease(spot.current!.position.x, (x0 + x1 - WIDE) / 2, 9), look.room.floor * (HOME.upper + state.first) + 0.03, ease(spot.current!.position.z, (DEEP - y0 - y1) / 2, 9));
    }
    spot.current!.visible = Boolean(look.room);
    flight.current.first = false;
    if (moving) invalidate();
  });

  return (
    <>
      {Object.entries(kit.groups).map(([name, meshes]) => (
        <group key={name} ref={(node) => { levels.current[name] = node; }}>{meshes.map((mesh) => <primitive key={mesh.uuid} object={mesh} />)}</group>
      ))}
      <mesh ref={cap} rotation-y={Math.PI / 2} position-y={6} renderOrder={2} onAfterRender={(renderer) => renderer.clearStencil()}>
        <planeGeometry args={[30, 60]} />
        <meshBasicMaterial color={accent} side={DoubleSide} stencilWrite stencilRef={0} stencilFunc={NotEqualStencilFunc} stencilFail={ReplaceStencilOp} stencilZFail={ReplaceStencilOp} stencilZPass={ReplaceStencilOp} />
      </mesh>
      <mesh ref={spot} rotation-x={-Math.PI / 2}>
        <planeGeometry />
        <meshBasicMaterial color={accent} transparent opacity={0.5} depthWrite={false} />
      </mesh>
      <directionalLight ref={sun} castShadow shadow-mapSize={[4096, 4096]} shadow-normalBias={0.025} shadow-bias={-0.0002} shadow-radius={2.5}>
        <orthographicCamera attach="shadow-camera" args={[-13, 13, 13, -13, 1, 60]} />
      </directionalLight>
      <hemisphereLight ref={sky} />
      {LAMPS.map(([x, up, y, floor, reach], i) => <pointLight key={i} ref={(node) => { lamps.current[i] = node; }} position={[x - WIDE / 2, up + floor * HOME.upper, DEEP / 2 - y]} color="#ffb060" distance={reach} decay={1.6} intensity={0} />)}
    </>
  );
}

/** The house, live. Drag turns it; the page still scrolls over it. */
export function House3D({ look, hour, accent, className, label }: { look: Look; hour: number; accent: string; className?: string; label: string }) {
  const holder = useRef<HTMLDivElement>(null);
  const controls = useRef<{ target: Vector3; update: () => void } | null>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "500px" });
    watch.observe(holder.current!);
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={holder} role="img" aria-label={label} className={className}>
      {near && (
        <Canvas frameloop="demand" shadows="percentage" dpr={[1, 2]} camera={{ fov: 26, near: 1, far: 160 }} gl={{ antialias: true, alpha: true, stencil: true }} style={{ touchAction: "pan-y" }}>
          <Suspense fallback={null}><House look={look} hour={hour} accent={accent} controls={controls} /></Suspense>
          <OrbitControls ref={controls as never} makeDefault enableZoom={false} enablePan={false} minPolarAngle={0.02} maxPolarAngle={1.53} rotateSpeed={0.7} dampingFactor={0.12} />
        </Canvas>
      )}
    </div>
  );
}
