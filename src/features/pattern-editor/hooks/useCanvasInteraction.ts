import { useState, useCallback } from "react";
import { hitTestCell, type RadialGridConfig, type CellHit } from "./useRadialGrid";

interface UseCanvasInteractionOptions {
  config: RadialGridConfig;
  onCellClick: (cell: CellHit) => void;
}

export function useCanvasInteraction({
  config,
  onCellClick,
}: UseCanvasInteractionOptions) {
  const [hoveredCell, setHoveredCell] = useState<CellHit | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleMouseMove = useCallback(
    (x: number, y: number) => {
      const hit = hitTestCell(x, y, config);
      setHoveredCell(hit);

      if (isDragging && hit) {
        onCellClick(hit);
      }
    },
    [config, isDragging, onCellClick],
  );

  const handleClick = useCallback(
    (x: number, y: number) => {
      const hit = hitTestCell(x, y, config);
      if (hit) {
        onCellClick(hit);
      }
    },
    [config, onCellClick],
  );

  const handleMouseDown = useCallback(
    (x: number, y: number) => {
      setIsDragging(true);
      const hit = hitTestCell(x, y, config);
      if (hit) {
        onCellClick(hit);
      }
    },
    [config, onCellClick],
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHoveredCell(null);
    setIsDragging(false);
  }, []);

  return {
    hoveredCell,
    isDragging,
    handleMouseMove,
    handleClick,
    handleMouseDown,
    handleMouseUp,
    handleMouseLeave,
  };
}
