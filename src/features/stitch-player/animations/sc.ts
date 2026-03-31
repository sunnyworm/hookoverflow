import type { StitchAnimation } from "./types";

export const scAnimation: StitchAnimation = {
  id: "sc",
  hasColorChange: false,
  totalDuration: 3.0,
  steps: [
    {
      descriptionKey: "steps.insert",
      duration: 1.0,
      keyframes: [
        { time: 0, hookPosition: [0, 2, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2, 0]] },
        { time: 0.5, hookPosition: [0, 1, 0], hookRotation: [-0.5, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 1, 0]] },
        { time: 1.0, hookPosition: [0, 0, 0], hookRotation: [-0.8, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 0, 0]] },
      ],
    },
    {
      descriptionKey: "steps.pullThrough",
      duration: 1.0,
      keyframes: [
        { time: 0, hookPosition: [0, 0, 0], hookRotation: [-0.8, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 1, 0], [0, 0, 0], [0.5, 0.5, 0]] },
        { time: 0.5, hookPosition: [0, 0.5, 0], hookRotation: [-0.3, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 1.5, 0], [0, 0.5, 0], [0.3, 1, 0]] },
        { time: 1.0, hookPosition: [0, 2, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 2, 0], [0.3, 1.5, 0]] },
      ],
    },
    {
      descriptionKey: "steps.pullThroughAll",
      duration: 1.0,
      keyframes: [
        { time: 0, hookPosition: [0, 2, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2, 0], [0.3, 1.5, 0], [0.5, 1, 0]] },
        { time: 0.5, hookPosition: [0, 2.5, 0], hookRotation: [0.2, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2.8, 0], [0, 2.5, 0], [0.3, 2, 0], [0.5, 1, 0]] },
        { time: 1.0, hookPosition: [0, 3, 0], hookRotation: [0.3, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 3, 0], [0, 3, 0], [0.3, 2, 0], [0.5, 1, 0]] },
      ],
    },
  ],
};

export const scColorAnimation: StitchAnimation = {
  id: "sc_color",
  hasColorChange: true,
  totalDuration: 3.5,
  steps: [
    ...scAnimation.steps.slice(0, 2),
    {
      descriptionKey: "steps.pullThroughAll",
      duration: 1.5,
      keyframes: [
        { time: 0, hookPosition: [0, 2, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2, 0]], yarnBControlPoints: [[2, 3, 0], [1, 2.5, 0], [0.5, 2, 0]] },
        { time: 0.75, hookPosition: [0, 2.5, 0], hookRotation: [0.1, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1.5, 2.5, 0], [-1, 2, 0]], yarnBControlPoints: [[2, 3, 0], [1, 2.8, 0], [0, 2.5, 0]] },
        { time: 1.5, hookPosition: [0, 3, 0], hookRotation: [0.3, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1.5, 2.5, 0], [-1, 2, 0]], yarnBControlPoints: [[2, 3, 0], [1, 3, 0], [0, 3, 0]] },
      ],
    },
  ],
};
