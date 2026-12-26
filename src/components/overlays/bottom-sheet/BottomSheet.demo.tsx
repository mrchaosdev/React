import { useState } from "react";
import { Button } from "@/components/ui/button/Button";
import { BottomSheet } from "./BottomSheet";

const TEAS = ["Mint, from the garden", "Black, very strong", "Ginger and lemon", "Just hot water"];

export default function BottomSheetDemo() {
  const [open, setOpen] = useState(false);
  const [tea, setTea] = useState(TEAS[0]);
  return (
    <div className="flex flex-col items-center gap-3">
      <Button size="lg" onClick={() => setOpen(true)}>Pick a tea</Button>
      <p className="text-sm text-[var(--muted)]">{tea}</p>
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Which tea?">
        <ul>
          {TEAS.map((name) => (
            <li key={name} className="border-t border-[var(--border)] first:border-0">
              <button type="button" onClick={() => { setTea(name); setOpen(false); }} className="w-full py-4 text-left text-lg">{name}</button>
            </li>
          ))}
        </ul>
      </BottomSheet>
    </div>
  );
}
