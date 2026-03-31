import type { StitchAnimation } from "./types";

export const magicRingAnimation: StitchAnimation = {
  id: "magic_ring",
  hasColorChange: false,
  totalDuration: 5.0,
  steps: [
    {
      descriptionKey: "steps.wrapRing",
      duration: 1.2,
      keyframes: [
        { time: 0, hookPosition: [2, 2, 0], hookRotation: [0, 0, 0], yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 1, 0]] },
        { time: 0.6, hookPosition: [2, 2, 0], hookRotation: [0, 0, 0], yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 0.5, 0], [1, 0, 0], [1.5, 0.5, 0]] },
        { time: 1.2, hookPosition: [2, 2, 0], hookRotation: [0, 0, 0], yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 0, 0], [1, -0.5, 0], [2, 0, 0], [1.5, 1, 0], [0, 0.5, 0]] },
      ],
    },
    {
      descriptionKey: "steps.insertIntoRing",
      duration: 1.0,
      keyframes: [
        { time: 0, hookPosition: [2, 2, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 0, 0], [1, -0.5, 0], [2, 0, 0], [1.5, 1, 0], [0, 0.5, 0]] },
        { time: 0.5, hookPosition: [0.5, 0.5, 0], hookRotation: [-0.5, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 0, 0], [1, -0.5, 0], [2, 0, 0], [1.5, 1, 0], [0, 0.5, 0]] },
        { time: 1.0, hookPosition: [0.5, -0.5, 0], hookRotation: [-0.8, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 0, 0], [1, -0.5, 0], [2, 0, 0], [1.5, 1, 0], [0, 0.5, 0]] },
      ],
    },
    {
      descriptionKey: "steps.pullThroughRing",
      duration: 1.3,
      keyframes: [
        { time: 0, hookPosition: [0.5, -0.5, 0], hookRotation: [-0.8, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 1, 0], [0.5, -0.5, 0]] },
        { time: 0.6, hookPosition: [0.5, 1, 0], hookRotation: [-0.2, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 1.5, 0], [0.5, 1, 0]] },
        { time: 1.3, hookPosition: [0.5, 2, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0.5, 2, 0]] },
      ],
    },
    {
      descriptionKey: "steps.chain1",
      duration: 1.5,
      keyframes: [
        { time: 0, hookPosition: [0.5, 2, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0.5, 2, 0]] },
        { time: 0.7, hookPosition: [0.5, 2, 0], hookRotation: [0.3, 0, -0.5], yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0.5, 2.2, 0], [0.8, 2, 0]] },
        { time: 1.5, hookPosition: [0.5, 3, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 3, 0], [0.5, 3, 0], [0.8, 2, 0]] },
      ],
    },
  ],
};
