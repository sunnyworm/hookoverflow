import { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import type { AnimationKeyframe, AnimationStep } from "../animations";
import { HookModel } from "./HookModel";
import { YarnModel } from "./YarnModel";
import { FabricModel } from "./FabricModel";

interface StitchSceneProps {
  step: AnimationStep | null;
  stepProgress: number;
  yarnColor?: string;
  yarnBColor?: string;
  className?: string;
}

function interpolateScalar(start: number, end: number, progress: number) {
  return start + (end - start) * progress;
}

function interpolateTuple(
  start: [number, number, number],
  end: [number, number, number],
  progress: number,
): [number, number, number] {
  return [
    interpolateScalar(start[0], end[0], progress),
    interpolateScalar(start[1], end[1], progress),
    interpolateScalar(start[2], end[2], progress),
  ];
}

function interpolatePoints(
  start: [number, number, number][],
  end: [number, number, number][],
  progress: number,
) {
  const maxLength = Math.max(start.length, end.length);

  return Array.from({ length: maxLength }, (_, index) => {
    const startPoint = start[index] ?? start[start.length - 1]!;
    const endPoint = end[index] ?? end[end.length - 1]!;
    return interpolateTuple(startPoint, endPoint, progress);
  });
}

function getInterpolatedKeyframe(step: AnimationStep | null, stepProgress: number) {
  if (!step || step.keyframes.length === 0) {
    return null;
  }

  if (step.keyframes.length === 1) {
    return step.keyframes[0]!;
  }

  const clampedProgress = Math.max(0, Math.min(1, stepProgress));
  const scaledTime = clampedProgress * step.duration;

  let startFrame = step.keyframes[0]!;
  let endFrame = step.keyframes[step.keyframes.length - 1]!;

  for (let index = 0; index < step.keyframes.length - 1; index += 1) {
    const current = step.keyframes[index]!;
    const next = step.keyframes[index + 1]!;

    if (scaledTime >= current.time && scaledTime <= next.time) {
      startFrame = current;
      endFrame = next;
      break;
    }
  }

  const segmentDuration = endFrame.time - startFrame.time;
  const localProgress = segmentDuration === 0 ? 0 : Math.max(0, Math.min(1, (scaledTime - startFrame.time) / segmentDuration));

  return {
    hookPosition: interpolateTuple(startFrame.hookPosition, endFrame.hookPosition, localProgress),
    hookRotation: interpolateTuple(startFrame.hookRotation, endFrame.hookRotation, localProgress),
    yarnControlPoints: interpolatePoints(
      startFrame.yarnControlPoints,
      endFrame.yarnControlPoints,
      localProgress,
    ),
    yarnBControlPoints:
      startFrame.yarnBControlPoints && endFrame.yarnBControlPoints
        ? interpolatePoints(startFrame.yarnBControlPoints, endFrame.yarnBControlPoints, localProgress)
        : endFrame.yarnBControlPoints ?? startFrame.yarnBControlPoints,
    cameraPosition:
      startFrame.cameraPosition && endFrame.cameraPosition
        ? interpolateTuple(startFrame.cameraPosition, endFrame.cameraPosition, localProgress)
        : endFrame.cameraPosition ?? startFrame.cameraPosition,
    cameraTarget:
      startFrame.cameraTarget && endFrame.cameraTarget
        ? interpolateTuple(startFrame.cameraTarget, endFrame.cameraTarget, localProgress)
        : endFrame.cameraTarget ?? startFrame.cameraTarget,
  } satisfies Omit<AnimationKeyframe, "time">;
}

export function StitchScene({
  step,
  stepProgress,
  yarnColor = "#ef4444",
  yarnBColor = "#3b82f6",
  className,
}: StitchSceneProps) {
  const frame = useMemo(() => getInterpolatedKeyframe(step, stepProgress), [step, stepProgress]);

  return (
    <div className={className}>
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[4, 4, 6]} fov={45} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 8, 5]} intensity={1.2} castShadow />
        <pointLight position={[-4, 4, 2]} intensity={0.4} />

        <group position={[0, 0, 0]}>
          <FabricModel />
          {frame ? (
            <>
              <HookModel position={frame.hookPosition} rotation={frame.hookRotation} />
              <YarnModel controlPoints={frame.yarnControlPoints} color={yarnColor} />
              {frame.yarnBControlPoints ? (
                <YarnModel controlPoints={frame.yarnBControlPoints} color={yarnBColor} />
              ) : null}
            </>
          ) : null}
        </group>

        <OrbitControls target={[0, 1.2, 0]} enablePan={false} minDistance={4} maxDistance={10} />
      </Canvas>
    </div>
  );
}
