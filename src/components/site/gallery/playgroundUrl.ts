import { defaultProps, type PlaygroundConfig } from "@/registry/playground";

/** Playground state from the URL. Anything invalid falls back to the default. */
export function readProps(config: PlaygroundConfig, params: URLSearchParams) {
  const props: Record<string, unknown> = defaultProps(config);
  for (const control of config.controls) {
    const raw = params.get(control.name);
    if (raw === null) continue;
    if (control.kind === "number") {
      const value = Number(raw);
      if (raw !== "" && Number.isFinite(value)) {
        props[control.name] = Math.min(control.max, Math.max(control.min, value));
      }
    } else if (control.kind === "boolean") {
      if (raw === "true" || raw === "false") props[control.name] = raw === "true";
    } else if (control.kind === "select") {
      if (control.options.includes(raw)) props[control.name] = raw;
    } else if (control.kind === "color") {
      if (/^#[0-9a-f]{6}$/i.test(raw)) props[control.name] = raw;
    } else {
      props[control.name] = raw;
    }
  }
  return props;
}

/** Only what differs from the defaults goes into the URL. */
export function writeProps(config: PlaygroundConfig, props: Record<string, unknown>) {
  const params = new URLSearchParams();
  const defaults: Record<string, unknown> = defaultProps(config);
  for (const { name } of config.controls) {
    if (props[name] !== defaults[name]) params.set(name, String(props[name]));
  }
  return params;
}
