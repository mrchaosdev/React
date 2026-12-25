import { Badge } from "./Badge";

/**
 * One cell per variant instead of one row of everything.
 *
 * Five badges in a single flex row read as a pile of buttons: nothing says
 * which pill is `success` and which is `warning`, so the demo shows colours
 * without showing the API. A labelled grid answers both at a glance.
 */
const CELLS = [
  { caption: "default", node: <Badge>Default</Badge> },
  { caption: "primary", node: <Badge variant="primary">Primary</Badge> },
  { caption: "outline", node: <Badge variant="outline">v0.1</Badge> },
  {
    caption: "success · dot pulse",
    node: (
      <Badge variant="success" dot pulse>
        Live
      </Badge>
    ),
  },
  {
    caption: "warning · dot",
    node: (
      <Badge variant="warning" dot>
        Experimental
      </Badge>
    ),
  },
  { caption: "default · dot", node: <Badge dot>Queued</Badge> },
];

export default function BadgeDemo() {
  return (
    <div className="mx-auto w-full max-w-lg">
      {/* Hairline separators come from the gap showing the border colour
          underneath, so no cell needs a border of its own to line up. */}
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--border)] sm:grid-cols-3">
        {CELLS.map((cell) => (
          <div
            key={cell.caption}
            className="flex flex-col items-center justify-center gap-2 bg-[var(--surface)] px-3 py-4"
          >
            {cell.node}
            <span className="font-mono text-[10px] tracking-wide text-[var(--muted)]">
              {cell.caption}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
