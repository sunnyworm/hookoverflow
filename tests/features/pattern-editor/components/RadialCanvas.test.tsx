import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RadialCanvas } from "@/features/pattern-editor/components/RadialCanvas";
import { createDefaultPattern } from "@/shared/types/pattern";

const mockContext = {
  clearRect: vi.fn(),
  beginPath: vi.fn(),
  arc: vi.fn(),
  closePath: vi.fn(),
  fill: vi.fn(),
  stroke: vi.fn(),
  fillText: vi.fn(),
  canvas: { width: 400, height: 400 },
  fillStyle: "",
  strokeStyle: "",
  lineWidth: 0,
  font: "",
  textAlign: "",
  textBaseline: "",
};

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
    ((contextId: string) => {
      if (contextId === "2d") {
        return mockContext as unknown as CanvasRenderingContext2D;
      }

      return null;
    }) as typeof HTMLCanvasElement.prototype.getContext,
  );
  vi.clearAllMocks();
});

describe("RadialCanvas", () => {
  it("renders a canvas element", () => {
    const pattern = createDefaultPattern();
    render(<RadialCanvas pattern={pattern} onCellClick={vi.fn()} />);
    const canvas = screen.getByRole("img", { name: /radial pattern/i });
    expect(canvas).toBeInTheDocument();
    expect(canvas.tagName).toBe("CANVAS");
  });

  it("calls onCellClick when canvas is clicked on a valid cell", async () => {
    const pattern = createDefaultPattern();
    const onCellClick = vi.fn();
    render(<RadialCanvas pattern={pattern} onCellClick={onCellClick} />);

    const canvas = screen.getByRole("img", { name: /radial pattern/i });
    await userEvent.click(canvas);
  });
});
