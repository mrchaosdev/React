import { LightMixer } from "./LightMixer";
import { ROOM, ROOM_ALT } from "./room";

export default function LightMixerDemo() {
  return <LightMixer lights={ROOM} alt={ROOM_ALT} />;
}
