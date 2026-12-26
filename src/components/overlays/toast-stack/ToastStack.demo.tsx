import { useEffect } from "react";
import { Button } from "@/components/ui/button/Button";
import { ToastStack, toast } from "./ToastStack";

const NEWS = [
  { text: "Soup is ready", detail: "Tomato, with too much basil" },
  { text: "Email deleted", detail: "It was from your landlord", action: { label: "Undo", onClick: () => toast("It is back") } },
  { text: "The cat is on the keyboard", detail: "Nothing was sent" },
];
let turn = 0;
const next = () => toast(NEWS[turn % 3].text, NEWS[turn++ % 3]);

export default function ToastStackDemo() {
  useEffect(() => {
    const close = [next(), next()];
    return () => close.forEach((stop) => stop());
  }, []);
  return (
    <div className="relative flex h-72 w-full justify-center pt-4">
      <Button onClick={next}>Say something</Button>
      <ToastStack contained position="center" />
    </div>
  );
}
