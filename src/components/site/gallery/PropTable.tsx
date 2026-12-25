import type { PropDoc } from "@/types/component";

/** Rows stack on a phone and line up as columns once there is room. */
export function PropTable({ props }: { props: PropDoc[] }) {
  return (
    <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
      {props.map((prop) => (
        <li
          key={prop.name}
          className="grid gap-x-4 gap-y-1 py-2.5 text-[13px] md:grid-cols-[11rem_minmax(0,1fr)_9rem]"
        >
          <code className="font-mono font-medium break-all">{prop.name}</code>
          <div className="min-w-0">
            <code className="font-mono text-xs break-words text-[var(--muted)]">
              {prop.type}
            </code>
            {prop.description ? (
              <p className="mt-0.5 max-w-prose text-[var(--muted)]">{prop.description}</p>
            ) : null}
          </div>
          <p className="text-xs text-[var(--muted)]">
            {prop.default === undefined ? (
              "No default"
            ) : (
              <>
                Default <code className="font-mono break-all">{prop.default}</code>
              </>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}
