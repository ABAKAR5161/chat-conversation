import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// jsdom ne sait pas lire de son.
vi.stubGlobal("Audio", class {
  play() { return Promise.resolve(); }
});

// jsdom ne calcule pas la mise en page.
vi.stubGlobal("ResizeObserver", class {
  observe() {}
  disconnect() {}
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
