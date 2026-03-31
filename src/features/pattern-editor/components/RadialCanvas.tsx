import { useRef, useEffect, useCallback, useMemo } from "react";
import type { MouseEvent } from "react";
import type { PatternDefinition } from "@/shared/types/pattern";
import { drawRadialGrid, useRadialGrid, type CellHit } from "../hooks/useRadialGrid";
import { useCanvasInteraction } from "../hooks/useCanvasInteraction";
import { getIncreasePositions } from "@/shared/utils/roundCalculation";

interface RadialCanvasProps {
  pattern: PatternDefinition;
  onCellClick: (cell: CellHit) => void;
  highlightCell?: CellHit | null;
  width?: number;
  height?: number;
}

export function RadialCanvas({
  pattern,
  onCellClick,
  highlightCell,
  width = 400,
  height = 400,
}: RadialCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { getConfig } = useRadialGrid(pattern);

  const increasePositions = useMemo(() => {
    const positions = new Map<number, number[]>();

    for (let round = 1; round <= pattern.rounds.length; round++) {
      const indices = getIncreasePositions(round);
      if (indices.length > 0) {
        positions.set(round, indices);
      }
    }

    return positions;
  }, [pattern.rounds.length]);

  const config = canvasRef.current
    ? getConfig(canvasRef.current)
    : {
        centerX: width / 2,
        centerY: height / 2,
        innerRadius: 30,
        ringWidth: 25,
        rounds: pattern.rounds.length,
      };

  const {
    hoveredCell,
    handleMouseMove,
    handleClick,
    handleMouseDown,
    handleMouseUp,
    handleMouseLeave,
  } = useCanvasInteraction({
    config,
    onCellClick,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    const currentConfig = getConfig(canvas);
    drawRadialGrid(ctx, pattern, currentConfig, {
      highlightCell: highlightCell ?? hoveredCell,
      increasePositions,
    });
  }, [pattern, hoveredCell, highlightCell, getConfig, increasePositions]);

  const getCanvasCoordinates = useCallback((event: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return null;
    }

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }, []);

  const handleCanvasMouseMove = useCallback(
    (event: MouseEvent<HTMLCanvasElement>) => {
      const coordinates = getCanvasCoordinates(event);
      if (!coordinates) {
        return;
      }

      handleMouseMove(coordinates.x, coordinates.y);
    },
    [getCanvasCoordinates, handleMouseMove],
  );

  const handleCanvasClick = useCallback(
    (event: MouseEvent<HTMLCanvasElement>) => {
      const coordinates = getCanvasCoordinates(event);
      if (!coordinates) {
        return;
      }

      handleClick(coordinates.x, coordinates.y);
    },
    [getCanvasCoordinates, handleClick],
  );

  const handleCanvasMouseDown = useCallback(
    (event: MouseEvent<HTMLCanvasElement>) => {
      const coordinates = getCanvasCoordinates(event);
      if (!coordinates) {
        return;
      }

      handleMouseDown(coordinates.x, coordinates.y);
    },
    [getCanvasCoordinates, handleMouseDown],
  );

  const handleCanvasMouseUp = useCallback(() => {
    handleMouseUp();
  }, [handleMouseUp]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      role="img"
      aria-label="Radial pattern grid"
      className="cursor-crosshair"
      onMouseMove={handleCanvasMouseMove}
      onClick={handleCanvasClick}
      onMouseDown={handleCanvasMouseDown}
      onMouseUp={handleCanvasMouseUp}
      onMouseLeave={handleMouseLeave}
    />
  );
}
