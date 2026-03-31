import { describe, it, expect, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useCanvasInteraction } from "@/features/pattern-editor/hooks/useCanvasInteraction";
import type { RadialGridConfig } from "@/features/pattern-editor/hooks/useRadialGrid";

const mockConfig: RadialGridConfig = {
  centerX: 200,
  centerY: 200,
  innerRadius: 30,
  ringWidth: 25,
  rounds: 6,
};

describe("useCanvasInteraction", () => {
  it("returns null hoveredCell initially", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick }),
    );
    expect(result.current.hoveredCell).toBeNull();
  });

  it("handleMouseMove updates hoveredCell when over a cell", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick }),
    );

    act(() => {
      result.current.handleMouseMove(242, 200);
    });

    expect(result.current.hoveredCell).toEqual({ round: 1, stitchIndex: 0 });
  });

  it("handleMouseMove sets hoveredCell to null when outside grid", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick }),
    );

    act(() => {
      result.current.handleMouseMove(200, 200);
    });

    expect(result.current.hoveredCell).toBeNull();
  });

  it("handleClick calls onCellClick with correct cell", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick }),
    );

    act(() => {
      result.current.handleClick(242, 200);
    });

    expect(onCellClick).toHaveBeenCalledWith({ round: 1, stitchIndex: 0 });
  });

  it("handleClick does not call onCellClick when outside grid", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick }),
    );

    act(() => {
      result.current.handleClick(200, 200);
    });

    expect(onCellClick).not.toHaveBeenCalled();
  });

  it("drag-to-paint: handleMouseDown starts drag and fires onCellClick", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick }),
    );

    act(() => {
      result.current.handleMouseDown(242, 200);
    });

    expect(result.current.isDragging).toBe(true);
    expect(onCellClick).toHaveBeenCalledWith({ round: 1, stitchIndex: 0 });
  });

  it("drag-to-paint: handleMouseMove fires onCellClick while dragging", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick }),
    );

    act(() => {
      result.current.handleMouseDown(242, 200);
    });
    onCellClick.mockClear();

    act(() => {
      result.current.handleMouseMove(270, 200);
    });

    expect(result.current.isDragging).toBe(true);
    expect(onCellClick).toHaveBeenCalled();
  });

  it("drag-to-paint: handleMouseUp stops drag", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick }),
    );

    act(() => {
      result.current.handleMouseDown(242, 200);
    });
    expect(result.current.isDragging).toBe(true);

    act(() => {
      result.current.handleMouseUp();
    });
    expect(result.current.isDragging).toBe(false);
  });

  it("drag-to-paint: handleMouseMove does NOT fire onCellClick when not dragging", () => {
    const onCellClick = vi.fn();
    const { result } = renderHook(() =>
      useCanvasInteraction({ config: mockConfig, onCellClick }),
    );

    act(() => {
      result.current.handleMouseMove(242, 200);
    });

    expect(result.current.hoveredCell).toEqual({ round: 1, stitchIndex: 0 });
    expect(onCellClick).not.toHaveBeenCalled();
  });
});
