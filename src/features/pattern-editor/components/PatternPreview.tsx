import type { PatternDefinition } from "@/shared/types/pattern";
import { RadialCanvas } from "./RadialCanvas";

interface PatternPreviewProps {
  pattern: PatternDefinition;
}

export function PatternPreview({ pattern }: PatternPreviewProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-2">
      <RadialCanvas pattern={pattern} onCellClick={() => {}} width={200} height={200} />
    </div>
  );
}
