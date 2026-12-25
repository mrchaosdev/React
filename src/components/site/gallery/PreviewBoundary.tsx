import { Component, type ReactNode } from "react";

/** One broken demo (no WebGL, failed chunk) must not take the page with it. */
export class PreviewBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <p className="w-full px-4 text-center text-sm text-[var(--muted)]">
        This preview failed to load. Reload the page to try again.
      </p>
    );
  }
}
