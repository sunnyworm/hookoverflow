import { useTranslation } from "react-i18next";
import type { CellHit } from "../hooks/useRadialGrid";
import { StitchType } from "@/shared/types/pattern";
import type { PatternDefinition } from "@/shared/types/pattern";

interface HoverTooltipProps {
  cell: CellHit | null;
  pattern: PatternDefinition;
  position: { x: number; y: number } | null;
}

const STITCH_ABBR: Record<StitchType, string> = {
  [StitchType.CH]: "ch",
  [StitchType.SL_ST]: "sl st",
  [StitchType.SC]: "sc",
  [StitchType.HDC]: "hdc",
  [StitchType.DC]: "dc",
};

export function HoverTooltip({ cell, pattern, position }: HoverTooltipProps) {
  const { t } = useTranslation();

  if (!cell || !position) {
    return null;
  }

  const round = pattern.rounds[cell.round - 1];
  if (!round) {
    return null;
  }

  const stitch = round.stitches[cell.stitchIndex];
  if (!stitch) {
    return null;
  }

  const abbr = STITCH_ABBR[stitch.type] ?? "?";

  return (
    <div
      className="pointer-events-none absolute z-10 rounded bg-gray-800 px-2 py-1 text-xs text-white shadow-lg"
      style={{
        left: position.x + 12,
        top: position.y - 8,
      }}
    >
      {t("tooltip.cellInfo", {
        round: cell.round,
        stitch: cell.stitchIndex + 1,
        type: abbr,
      })}
    </div>
  );
}
