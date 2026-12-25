import { RadarPing } from "./RadarPing";

export default function RadarPingDemo() {
  return (
    <RadarPing
      className="w-full max-w-[21rem]"
      contacts={[
        { bearing: 38, range: 0.6, label: "Ferry" },
        { bearing: 118, range: 0.42, label: "Tug" },
        { bearing: 205, range: 0.7 },
        { bearing: 291, range: 0.66, label: "Buoy" },
      ]}
    />
  );
}
