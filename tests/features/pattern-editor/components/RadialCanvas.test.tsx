import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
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
  vi.spyOn(HTMLCanvasElement.prototype, "getBoundingClientRect").mockReturnValue({
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    right: 400,
    bottom: 400,
    width: 400,
    height: 400,
    toJSON: () => ({}),
  } as DOMRect);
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

  it("fires onCellClick only once for a single click interaction", () => {
    const pattern = createDefaultPattern();
    const onCellClick = vi.fn();
    render(<RadialCanvas pattern={pattern} onCellClick={onCellClick} width={400} height={400} />);

    const canvas = screen.getByRole("img", { name: /radial pattern/i });
    fireEvent.mouseDown(canvas, { clientX: 242, clientY: 200 });
    fireEvent.mouseUp(canvas, { clientX: 242, clientY: 200 });
    fireEvent.click(canvas, { clientX: 242, clientY: 200 });

    expect(onCellClick).toHaveBeenCalledTimes(1);
    expect(onCellClick).toHaveBeenCalledWith({ round: 1, stitchIndex: 0 });
  });

  it("uses the mounted canvas config for hit testing", async () => {
    const pattern = createDefaultPattern();
    const onCellClick = vi.fn();
    render(<RadialCanvas pattern={pattern} onCellClick={onCellClick} width={400} height={400} />);

    await waitFor(() => {
      expect(mockContext.clearRect).toHaveBeenCalled();
    });

    const canvas = screen.getByRole("img", { name: /radial pattern/i });
    fireEvent.mouseDown(canvas, { clientX: 385, clientY: 200 });

    expect(onCellClick).toHaveBeenCalledWith({ round: 6, stitchIndex: 0 });
  });

  it("does not throw when canvas is interacted with", async () => {
    const pattern = createDefaultPattern();
    const onCellClick = vi.fn();
    render(<RadialCanvas pattern={pattern} onCellClick={onCellClick} />);

    const canvas = screen.getByRole("img", { name: /radial pattern/i });
    await userEvent.pointer({ target: canvas, keys: "[MouseLeft]" });

    expect(canvas).toBeInTheDocument();
  });
});
