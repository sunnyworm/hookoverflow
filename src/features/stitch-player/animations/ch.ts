import type { StitchAnimation } from "./types";

export const chAnimation: StitchAnimation = {
  id: "ch",
  hasColorChange: false,
  totalDuration: 1.5,
  steps: [
    {
      descriptionKey: "steps.yarnOver",
      duration: 0.75,
      keyframes: [
        { time: 0, hookPosition: [0, 2, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2, 0]] },
        { time: 0.75, hookPosition: [0, 2, 0], hookRotation: [0.3, 0, -0.5], yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2.2, 0], [0.3, 2, 0]] },
      ],
    },
    {
      descriptionKey: "steps.pullThrough",
      duration: 0.75,
      keyframes: [
        { time: 0, hookPosition: [0, 2, 0], hookRotation: [0.3, 0, -0.5], yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2.2, 0], [0.3, 2, 0]] },
        { time: 0.75, hookPosition: [0, 3, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 3, 0], [0, 3, 0], [0.3, 2, 0]] },
      ],
    },
  ],
};

export const chColorAnimation: StitchAnimation = {
  id: "ch_color",
  hasColorChange: true,
  totalDuration: 2.0,
  steps: [
    chAnimation.steps[0]!,
    {
      descriptionKey: "steps.pullThroughColorChange",
      duration: 1.25,
      keyframes: [
        { time: 0, hookPosition: [0, 2, 0], hookRotation: [0.3, 0, -0.5], yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2.2, 0]], yarnBControlPoints: [[2, 3, 0], [1, 2.5, 0], [0.3, 2, 0]] },
        { time: 1.25, hookPosition: [0, 3, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2, 0]], yarnBControlPoints: [[2, 3, 0], [1, 3, 0], [0, 3, 0]] },
      ],
    },
  ],
};
