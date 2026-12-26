import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { FileText, Upload, X } from "lucide-react";
import { cn } from "@/lib/cn";

export type FileDropProps = {
  label?: string;
  accept?: string;
  /** Megabytes for one file. */
  maxSize?: number;
  maxFiles?: number;
  onChange?: (files: File[]) => void;
  className?: string;
};

const size = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`);

function allowed(file: File, accept?: string) {
  if (!accept) return true;
  return accept.split(",").map((rule) => rule.trim().toLowerCase()).some((rule) =>
    rule.startsWith(".") ? file.name.toLowerCase().endsWith(rule) : rule.endsWith("/*") ? file.type.startsWith(rule.slice(0, -1)) : file.type === rule,
  );
}

function Picture({ file }: { file: File }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!file.type.startsWith("image/")) return;
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return url ? <img src={url} alt="" className="size-11 rounded-[var(--radius-sm)] object-cover" /> : <span className="grid size-11 place-items-center rounded-[var(--radius-sm)] bg-[var(--surface-3)]"><FileText aria-hidden className="size-5" /></span>;
}

export function FileDrop({ label = "Drop files here", accept, maxSize = 5, maxFiles = 4, onChange, className }: FileDropProps) {
  const id = useId();
  const [files, setFiles] = useState<File[]>([]);
  const [problem, setProblem] = useState("");
  const [over, setOver] = useState(false);
  // entering a child fires leave on the parent, so count instead of toggling
  const depth = useRef(0);

  const update = (next: File[]) => {
    setFiles(next);
    onChange?.(next);
  };
  const add = (list: FileList | null) => {
    const next = [...files];
    const problems: string[] = [];
    for (const file of Array.from(list ?? [])) {
      if (next.some((other) => other.name === file.name && other.size === file.size)) continue;
      if (!allowed(file, accept)) problems.push(`${file.name} is not a file we can take.`);
      else if (file.size > maxSize * 1e6) problems.push(`${file.name} is ${size(file.size)}. The most is ${maxSize} MB.`);
      else if (next.length >= maxFiles) problems.push(`${file.name} did not fit. ${maxFiles} files is the most.`);
      else next.push(file);
    }
    setProblem(problems.join(" "));
    if (next.length !== files.length) update(next);
  };

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 460, damping: 34 }}>
      <div className={cn("w-full max-w-md", className)}>
        <motion.label
          htmlFor={id}
          animate={{ scale: over ? 1.025 : 1 }}
          onDragEnter={(event) => { event.preventDefault(); depth.current += 1; setOver(true); }}
          onDragLeave={() => { depth.current -= 1; if (depth.current <= 0) setOver(false); }}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => { event.preventDefault(); depth.current = 0; setOver(false); add(event.dataTransfer.files); }}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-[var(--radius-lg)] border-2 border-dashed px-5 py-8 text-center transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-[var(--ring)]",
            over ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--on-primary)]" : "border-[var(--border-strong)] bg-[var(--surface)] hover:border-[var(--muted)]",
          )}
        >
          <motion.span animate={{ y: over ? -7 : 0 }} className="mb-2"><Upload aria-hidden className="size-7" /></motion.span>
          <span className="text-lg font-semibold">{over ? "Let go" : label}</span>
          <span className={cn("text-sm", !over && "text-[var(--muted)]")}>or press to choose. Up to {maxSize} MB each</span>
          <input id={id} type="file" multiple accept={accept} className="sr-only" onChange={(event) => { add(event.target.files); event.target.value = ""; }} />
        </motion.label>
        <p role="alert" className="mt-2 text-sm font-medium empty:hidden">{problem}</p>
        <ul className="mt-2">
          <AnimatePresence initial={false}>
            {files.map((file) => (
              <motion.li key={file.name + file.size} layout initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} className="flex items-center gap-3 py-1.5">
                <Picture file={file} />
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{file.name}</span><span className="block text-xs text-[var(--muted)]">{size(file.size)}</span></span>
                <button type="button" aria-label={`Remove ${file.name}`} onClick={() => update(files.filter((other) => other !== file))} className="grid size-10 place-items-center rounded-[var(--radius-sm)] text-[var(--muted)] hover:bg-[var(--surface-3)] hover:text-[var(--foreground)]"><X aria-hidden className="size-4" /></button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </MotionConfig>
  );
}
