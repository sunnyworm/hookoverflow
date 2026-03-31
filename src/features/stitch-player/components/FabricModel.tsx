interface FabricModelProps {
  color?: string;
}

export function FabricModel({ color = "#d6bcfa" }: FabricModelProps) {
  return (
    <group>
      <mesh position={[0, -0.2, 0]} receiveShadow>
        <cylinderGeometry args={[1.4, 1.4, 0.35, 40]} />
        <meshStandardMaterial color={color} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <torusGeometry args={[1.15, 0.12, 18, 48]} />
        <meshStandardMaterial color="#a78bfa" roughness={0.85} />
      </mesh>
    </group>
  );
}
