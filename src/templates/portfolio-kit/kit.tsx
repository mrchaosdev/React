import { createContext, use, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Kit = {
  text: Record<string, string>;
  editing: boolean;
  /** Goes up on reset, so edited nodes are rebuilt from the defaults. */
  round: number;
  write: (key: string, value: string) => void;
};
export const KitContext = createContext<Kit>({ text: {}, editing: false, round: 0, write: () => {} });
export const useKit = () => use(KitContext);

/** A piece of text the owner can click and retype while editing is on. The children are the sample text. */
export function T({ k, as: Tag = "span", className, children }: { k: string; as?: "span" | "p" | "h1" | "h2" | "h3" | "dt" | "dd" | "td"; className?: string; children?: ReactNode }) {
  const { text, editing, round, write } = useKit();
  return (
    <Tag
      key={round}
      className={cn(className, editing && "pointer-events-auto cursor-text rounded-xs outline-2 outline-offset-4 outline-dashed outline-current/50 hover:outline-current focus:outline-solid")}
      {...(editing && {
        contentEditable: "plaintext-only",
        suppressContentEditableWarning: true,
        spellCheck: false,
        role: "textbox",
        "aria-label": `Edit ${k}`,
        onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
          event.stopPropagation();
          if (event.key === "Enter" || event.key === "Escape") {
            event.preventDefault();
            event.currentTarget.blur();
          }
        },
        onBlur: (event: React.FocusEvent<HTMLElement>) => write(k, event.currentTarget.textContent ?? ""),
      })}
    >
      {text[k] ?? children}
    </Tag>
  );
}

/** An email link that turns into plain editable text while editing. */
export function Mail({ className, subject }: { className?: string; subject?: string }) {
  const { text, editing } = useKit();
  if (editing) return <T k="email" className={className} />;
  return <a href={`mailto:${text.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`} className={className}>{text.email}</a>;
}
