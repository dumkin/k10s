import { vi } from "vitest";

// Keep Solid and its DOM renderer alive across
// resetModules so cached mocks and fresh app modules share the same reactive graph.
vi.mock("solid-js", async (importOriginal) => importOriginal<typeof import("solid-js")>());
vi.mock("@solidjs/web", async (importOriginal) => importOriginal<typeof import("@solidjs/web")>());
