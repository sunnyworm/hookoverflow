import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Euler, Group, Vector3 } from "three";
import type { Vector3Tuple } from "three";

interface HookModelProps {
  position: Vector3Tuple;
  rotation: Vector3Tuple;
  color?: string;
}

export function HookModel({
  position,
  rotation,
  color = "#d4a373",
}: HookModelProps) {
  const groupRef = useRef<Group>(null);
  const targetPosition = useMemo(() => new Vector3(), []);
  const targetRotation = useMemo(() => new Euler(), []);

  useFrame((_state, delta) => {
    const group = groupRef.current;
    if (!group) {
      return;
    }

    targetPosition.set(...position);
    targetRotation.set(...rotation);

    const lerpAlpha = Math.min(1, delta * 8);
    group.position.lerp(targetPosition, lerpAlpha);
    group.rotation.x += (targetRotation.x - group.rotation.x) * lerpAlpha;
    group.rotation.y += (targetRotation.y - group.rotation.y) * lerpAlpha;
    group.rotation.z += (targetRotation.z - group.rotation.z) * lerpAlpha;
  });

  return (
    <group ref={groupRef}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.08, 0.08, 3.2, 24]} />
        <meshStandardMaterial color={color} metalness={0.35} roughness={0.45} />
      </mesh>

      <mesh position={[0, 1.7, 0]} castShadow>
        <coneGeometry args={[0.14, 0.5, 24]} />
        <meshStandardMaterial color="#c08457" metalness={0.25} roughness={0.5} />
      </mesh>

      <mesh position={[0, -1.5, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.12, 0.15, 0.9, 24]} />
        <meshStandardMaterial color="#5b4636" roughness={0.8} />
      </mesh>
    </group>
  );
}
