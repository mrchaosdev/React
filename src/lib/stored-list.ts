import { useSyncExternalStore } from "react";

const EMPTY: string[] = [];

/** A short list of strings kept in the browser and shared by every component that reads it. */
export function createStoredList(key: string, limit = 200) {
  let value: string[] | null = null;
  const listeners = new Set<() => void>();
  const load = () => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
      return Array.isArray(saved) ? saved.filter((item): item is string => typeof item === "string") : [];
    } catch {
      return [];
    }
  };
  const get = () => (value ??= load());
  const set = (next: string[]) => {
    value = next.slice(0, limit);
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // private window or full storage: it still works until the tab closes
    }
    listeners.forEach((listener) => listener());
  };
  const subscribe = (listener: () => void) => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key) return;
      value = null;
      listener();
    };
    listeners.add(listener);
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  };
  return { get, set, use: () => useSyncExternalStore(subscribe, get, () => EMPTY) };
}

/** Both hold catalogue keys such as `components/tilt`, newest first. */
export const saved = createStoredList("chaos-saved");
export const recent = createStoredList("chaos-recent", 6);

export function toggleSaved(key: string) {
  const now = saved.get();
  saved.set(now.includes(key) ? now.filter((item) => item !== key) : [key, ...now]);
}
export function rememberOpened(key: string) {
  recent.set([key, ...recent.get().filter((item) => item !== key)]);
}
