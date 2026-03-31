import type { Vector3Tuple } from "three";

export interface AnimationKeyframe {
  time: number;
  hookPosition: Vector3Tuple;
  hookRotation: Vector3Tuple;
  yarnControlPoints: Vector3Tuple[];
  yarnBControlPoints?: Vector3Tuple[];
  cameraPosition?: Vector3Tuple;
  cameraTarget?: Vector3Tuple;
}

export interface AnimationStep {
  descriptionKey: string;
  keyframes: AnimationKeyframe[];
  duration: number;
}

export interface StitchAnimation {
  id: string;
  steps: AnimationStep[];
  totalDuration: number;
  hasColorChange: boolean;
}
