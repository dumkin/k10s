import { flush } from "solid-js";
import { vi } from "vitest";

/** Synthetic events run in one JS task in jsdom. Give each its own Solid update,
 * including any state set up immediately before the event. */
export function dispatch(target: EventTarget, event: Event) {
  flush();
  return flush(() => target.dispatchEvent(event));
}

/** Let effects arm their timers, advance the fake clock and commit the callbacks. */
export function advance(ms: number) {
  flush();
  vi.advanceTimersByTime(ms);
  flush();
}
