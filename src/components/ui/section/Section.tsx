import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Container } from "../container/Container";

export type SectionProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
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
    <section className={cn("py-10 sm:py-12 lg:py-14", className)} {...props}>
      {bleed ? (
        children
      ) : (
        <Container size={size}>
          {header ? (
            <div
              className={cn(
                "mb-6 flex flex-col gap-2 lg:mb-8",
                align === "center" && "items-center text-center",
              )}
            >
              {eyebrow ? (
                <span className="text-sm font-medium text-[var(--primary-text)]">
                  {eyebrow}
                </span>
              ) : null}
              {title ? (
                <h2 className="font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl">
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
