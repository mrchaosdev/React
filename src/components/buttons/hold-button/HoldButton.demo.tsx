import { HoldButton } from "./HoldButton";

export default function HoldButtonDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      <HoldButton duration={1.2} confirmLabel="Deleted" color="var(--accent)">
        Hold to delete
      </HoldButton>
      <p className="text-xs text-[var(--muted)]">
        Press and hold — releasing early cancels it.
      </p>
    </div>
  );
}
