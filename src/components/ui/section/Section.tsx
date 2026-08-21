import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Container } from "../container/Container";

export type SectionProps = HTMLAttributes<HTMLElement> & {
  eyebrow?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  size?: "sm" | "md" | "lg" | "full";
  bleed?: boolean;
};

/** Vertical rhythm + optional section header, so pages stay consistent. */
export function Section({
  eyebrow,
  title,
  description,
  align = "left",
  size = "lg",
  bleed = false,
  className,
  children,
  ...props
}: SectionProps) {
  const header = eyebrow || title || description;

  return (
    <section className={cn("py-16 sm:py-24", className)} {...props}>
      {bleed ? (
        children
      ) : (
        <Container size={size}>
          {header ? (
            <div
              className={cn(
                "mb-10 flex flex-col gap-3",
                align === "center" && "items-center text-center",
              )}
            >
              {eyebrow ? (
                <span className="font-mono text-xs tracking-[0.18em] text-[var(--primary)] uppercase">
                  {eyebrow}
                </span>
              ) : null}
              {title ? (
                <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                  {title}
                </h2>
              ) : null}
              {description ? (
                <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                  {description}
                </p>
              ) : null}
            </div>
          ) : null}
          {children}
        </Container>
      )}
    </section>
  );
}
