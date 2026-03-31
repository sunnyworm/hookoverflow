import { useMemo } from "react";
import { CatmullRomCurve3, TubeGeometry, Vector3 } from "three";
import type { Vector3Tuple } from "three";

interface YarnModelProps {
  controlPoints: Vector3Tuple[];
  color?: string;
  radius?: number;
}

export function YarnModel({
  controlPoints,
  color = "#ef4444",
  radius = 0.06,
}: YarnModelProps) {
  const geometry = useMemo(() => {
    if (controlPoints.length < 2) return null;

    const points = controlPoints.map((point) => new Vector3(...point));
    const curve = new CatmullRomCurve3(points, false, "catmullrom", 0.5);

    return new TubeGeometry(curve, Math.max(16, controlPoints.length * 8), radius, 10, false);
  }, [controlPoints, radius]);

  if (!geometry) {
    return null;
  }

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.75} />
    </mesh>
  );
}
