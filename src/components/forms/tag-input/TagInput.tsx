import { useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

export type TagInputProps = {
  label: string;
  defaultValue?: string[];
  suggestions?: string[];
  max?: number;
  onChange?: (tags: string[]) => void;
  className?: string;
};

export function TagInput({ label, defaultValue = [], suggestions = [], max = 12, onChange, className }: TagInputProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [tags, setTags] = useState(defaultValue);
  const [text, setText] = useState("");
  const [repeat, setRepeat] = useState({ tag: "", times: 0 });
  const [said, setSaid] = useState("");
  const same = (a: string) => (b: string) => a.toLowerCase() === b.toLowerCase();

  const update = (next: string[], message: string) => {
    setTags(next);
    setSaid(message);
    onChange?.(next);
  };
  const add = (raw: string) => {
    const next = [...tags];
    let twice = "";
    for (const tag of raw.split(/[,\n;]/).map((part) => part.trim()).filter(Boolean)) {
      const there = next.find(same(tag));
      if (there) twice = there;
      else if (next.length < max) next.push(tag);
    }
    setText("");
    if (next.length > tags.length) update(next, `Added ${next.slice(tags.length).join(", ")}`);
    if (twice) {
      setRepeat((old) => ({ tag: twice, times: old.times + 1 }));
      setSaid(`${twice} is already there`);
    }
  };
  const remove = (tag: string) => {
    update(tags.filter((item) => item !== tag), `Removed ${tag}`);
    input.current?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    if ((event.key === "Enter" || event.key === ",") && text.trim()) {
      event.preventDefault();
      add(text);
    } else if (event.key === "Backspace" && !text && tags.length) remove(tags[tags.length - 1]);
  };
  const left = suggestions.filter((item) => !tags.some(same(item)));

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 520, damping: 34 }}>
      <div className={cn("w-full max-w-md", className)}>
        <label htmlFor={id} className="mb-2 block text-sm font-medium">{label}</label>
        <div onClick={() => input.current?.focus()} className="flex min-h-14 cursor-text flex-wrap items-center gap-1.5 rounded-[var(--radius-md)] border-2 border-[var(--border-strong)] bg-[var(--surface)] p-2 transition-colors focus-within:border-[var(--foreground)]">
          <AnimatePresence mode="popLayout">
            {tags.map((tag) => (
              <motion.span key={tag} layout initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}>
                <motion.span
                  key={repeat.tag === tag ? repeat.times : 0}
                  animate={repeat.tag === tag ? { y: [0, -9, 0, -3, 0] } : undefined}
                  className="flex items-center gap-0.5 rounded-[var(--radius-sm)] bg-[var(--primary)] py-0.5 pr-0.5 pl-2.5 text-sm font-medium text-[var(--on-primary)]"
                >
                  {tag}
                  <button type="button" aria-label={`Remove ${tag}`} onClick={() => remove(tag)} className="grid size-7 place-items-center rounded-[4px] hover:bg-black/15">
                    <X aria-hidden className="size-3.5" />
                  </button>
                </motion.span>
              </motion.span>
            ))}
          </AnimatePresence>
          <input
            ref={input}
            id={id}
            value={text}
            disabled={tags.length >= max}
            onChange={(event) => (/[,;\n]/.test(event.target.value) ? add(event.target.value) : setText(event.target.value))}
            onKeyDown={onKeyDown}
            onBlur={() => text.trim() && add(text)}
            placeholder={tags.length >= max ? `That is all ${max}` : tags.length ? "" : "Type, then press Enter"}
            className="h-8 min-w-24 flex-1 bg-transparent px-1.5 text-base outline-none placeholder:text-[var(--muted)] focus-visible:outline-none"
          />
        </div>
        {left.length && tags.length < max ? (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-sm">
            {left.slice(0, 5).map((item) => (
              <button key={item} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => add(item)} className="rounded-[var(--radius-sm)] border border-[var(--border-strong)] px-2.5 py-1 text-[var(--muted)] hover:text-[var(--foreground)]">
                + {item}
              </button>
            ))}
          </div>
        ) : null}
        <p role="status" className="sr-only">{said}</p>
      </div>
    </MotionConfig>
  );
}
