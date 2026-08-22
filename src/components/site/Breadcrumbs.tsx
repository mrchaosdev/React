import { Fragment } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/cn";

export type Crumb = {
  label: string;
  to?: string;
};

/**
 * Breadcrumb trail for detail pages. The last crumb is always the current
 * page — rendered as plain text, not a link, and never truncated.
 */
export function Breadcrumbs({
  items,
  className,
}: {
  items: Crumb[];
  className?: string;
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        "flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted)]",
        className,
      )}
    >
      <Link
        to="/"
        aria-label="Home"
        className="grid size-5 shrink-0 place-items-center rounded-[4px] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]"
      >
        <Home className="size-3.5" />
      </Link>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <Fragment key={`${item.label}-${index}`}>
            <ChevronRight className="size-3 shrink-0 text-[var(--border-strong)]" />
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="truncate transition-colors hover:text-[var(--foreground)]"
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={cn(
                  "truncate",
                  isLast && "font-medium text-[var(--foreground)]",
                )}
                aria-current={isLast ? "page" : undefined}
              >
                {item.label}
              </span>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
