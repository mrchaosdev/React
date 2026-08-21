import { Compass, Home, Layers, MessageCircle, Settings } from "lucide-react";
import { Dock } from "./Dock";

const ITEMS = [
  { id: "home", label: "Home", icon: Home },
  { id: "explore", label: "Explore", icon: Compass },
  { id: "layers", label: "Layers", icon: Layers },
  { id: "chat", label: "Chat", icon: MessageCircle },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function DockDemo() {
  return (
    <div className="flex justify-center">
      <Dock items={ITEMS} />
    </div>
  );
}
