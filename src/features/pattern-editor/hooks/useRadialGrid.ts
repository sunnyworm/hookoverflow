import { useCallback, useRef } from "react";
import { getStitchCountForRound } from "@/shared/utils/roundCalculation";
import type { PatternDefinition } from "@/shared/types/pattern";

export interface RadialGridConfig {
  centerX: number;
  centerY: number;
  innerRadius: number;
  ringWidth: number;
  rounds: number;
}

export interface CellHit {
  round: number;
  stitchIndex: number;
}

export interface CellPath {
  innerRadius: number;
  outerRadius: number;
  startAngle: number;
  endAngle: number;
}

export function polarToCartesian(
  centerX: number,
  centerY: number,
  radius: number,
  angle: number,
): [number, number] {
  return [
    centerX + radius * Math.cos(angle),
    centerY + radius * Math.sin(angle),
  ];
}

export function cartesianToPolar(
  centerX: number,
  centerY: number,
  x: number,
  y: number,
): { angle: number; radius: number } {
  const dx = x - centerX;
  const dy = y - centerY;
  const radius = Math.sqrt(dx * dx + dy * dy);
  let angle = Math.atan2(dy, dx);

  if (angle < 0) {
    angle += 2 * Math.PI;
  }

  return { angle, radius };
}

export function hitTestCell(
  x: number,
  y: number,
  config: RadialGridConfig,
): CellHit | null {
  const { angle, radius } = cartesianToPolar(config.centerX, config.centerY, x, y);

  if (radius < config.innerRadius) {
    return null;
  }

  const maxRadius = config.innerRadius + config.ringWidth * config.rounds;
  if (radius > maxRadius) {
    return null;
  }

  const ringOffset = radius - config.innerRadius;
  const round = Math.floor(ringOffset / config.ringWidth) + 1;
  if (round < 1 || round > config.rounds) {
    return null;
  }

  const stitchCount = getStitchCountForRound(round);
  const arcWidth = (2 * Math.PI) / stitchCount;
  const stitchIndex = Math.floor(angle / arcWidth);

  return {
    round,
    stitchIndex: Math.min(stitchIndex, stitchCount - 1),
  };
}

export function getCellPath(
  round: number,
  stitchIndex: number,
  config: RadialGridConfig,
): CellPath {
  const innerRadius = config.innerRadius + (round - 1) * config.ringWidth;
  const outerRadius = innerRadius + config.ringWidth;
  const stitchCount = getStitchCountForRound(round);
  const arcWidth = (2 * Math.PI) / stitchCount;
  const startAngle = stitchIndex * arcWidth;
  const endAngle = startAngle + arcWidth;

  return { innerRadius, outerRadius, startAngle, endAngle };
}

export function drawRadialGrid(
  ctx: CanvasRenderingContext2D,
  pattern: PatternDefinition,
  config: RadialGridConfig,
  options?: {
    highlightCell?: CellHit | null;
    increasePositions?: Map<number, number[]>;
  },
): void {
  const { centerX, centerY } = config;

  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  for (let roundIdx = 0; roundIdx < pattern.rounds.length; roundIdx++) {
    const round = pattern.rounds[roundIdx]!;
    const roundNumber = roundIdx + 1;
    const cellPath = getCellPath(roundNumber, 0, config);
    const stitchCount = round.stitches.length;
    const arcWidth = (2 * Math.PI) / stitchCount;

    for (let stitchIndex = 0; stitchIndex < stitchCount; stitchIndex++) {
      const stitch = round.stitches[stitchIndex]!;
      const startAngle = stitchIndex * arcWidth;
      const endAngle = startAngle + arcWidth;

      ctx.beginPath();
      ctx.arc(centerX, centerY, cellPath.outerRadius, startAngle, endAngle);
      ctx.arc(centerX, centerY, cellPath.innerRadius, endAngle, startAngle, true);
      ctx.closePath();

      const color = pattern.palette.colors[stitch.colorIndex];
      ctx.fillStyle = color?.hex ?? "#FFFFFF";
      ctx.fill();

      ctx.strokeStyle = "#999";
      ctx.lineWidth = 0.5;
      ctx.stroke();

      if (
        options?.highlightCell &&
        options.highlightCell.round === roundNumber &&
        options.highlightCell.stitchIndex === stitchIndex
      ) {
        ctx.fillStyle = "rgba(59, 130, 246, 0.3)";
        ctx.fill();
        ctx.strokeStyle = "#3B82F6";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      const increases = options?.increasePositions?.get(roundNumber);
      if (increases?.includes(stitchIndex)) {
        const midAngle = (startAngle + endAngle) / 2;
        const midRadius = (cellPath.innerRadius + cellPath.outerRadius) / 2;
        const [mx, my] = polarToCartesian(centerX, centerY, midRadius, midAngle);
        ctx.fillStyle = "#333";
        ctx.font = "8px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("+", mx, my);
      }
    }
  }
}

export function useRadialGrid(pattern: PatternDefinition) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const getConfig = useCallback(
    (canvas: HTMLCanvasElement): RadialGridConfig => {
      const size = Math.min(canvas.width, canvas.height);
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const totalRounds = pattern.rounds.length;
      const maxRadius = size / 2 - 10;
      const innerRadius = Math.max(20, maxRadius * 0.1);
      const ringWidth = (maxRadius - innerRadius) / totalRounds;

      return { centerX, centerY, innerRadius, ringWidth, rounds: totalRounds };
    },
    [pattern.rounds.length],
  );

  return { canvasRef, getConfig };
}
