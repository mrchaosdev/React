import { LightMixer } from "./LightMixer";
import { ROOM, ROOM_ALT } from "./room";

export default function LightMixerCard() {
  return <LightMixer lights={ROOM} alt={ROOM_ALT} controls={false} />;
}
