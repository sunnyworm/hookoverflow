import "@testing-library/jest-dom/vitest";

import { vi } from "vitest";

const mockCanvasContext = {
  clearRect: vi.fn(),
  beginPath: vi.fn(),
  arc: vi.fn(),
  closePath: vi.fn(),
  fill: vi.fn(),
  stroke: vi.fn(),
  fillText: vi.fn(),
  canvas: { width: 500, height: 500 },
  fillStyle: "",
  strokeStyle: "",
  lineWidth: 0,
  font: "",
  textAlign: "start",
  textBaseline: "alphabetic",
};

vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
  ((contextId: string) => {
    if (contextId === "2d") {
      return mockCanvasContext as unknown as CanvasRenderingContext2D;
    }

    return null;
  }) as typeof HTMLCanvasElement.prototype.getContext,
);

class ResizeObserverMock implements ResizeObserver {
  observe() {}

  unobserve() {}

  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverMock;
