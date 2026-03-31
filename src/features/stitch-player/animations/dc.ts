import type { StitchAnimation } from "./types";

export const dcAnimation: StitchAnimation = {
  id: "dc",
  hasColorChange: false,
  totalDuration: 4.5,
  steps: [
    {
      descriptionKey: "steps.yarnOver",
      duration: 0.7,
      keyframes: [
        { time: 0, hookPosition: [0, 2, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2, 0]] },
        { time: 0.7, hookPosition: [0, 2, 0], hookRotation: [0.3, 0, -0.5], yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2.2, 0], [0.3, 2, 0]] },
      ],
    },
    {
      descriptionKey: "steps.insert",
      duration: 0.8,
      keyframes: [
        { time: 0, hookPosition: [0, 2, 0], hookRotation: [0.3, 0, -0.5], yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2.2, 0], [0.3, 2, 0]] },
        { time: 0.4, hookPosition: [0, 1, 0], hookRotation: [-0.3, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 1, 0], [0.3, 1.5, 0]] },
        { time: 0.8, hookPosition: [0, 0, 0], hookRotation: [-0.7, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 1.5, 0], [0, 0, 0], [0.3, 0.5, 0]] },
      ],
    },
    {
      descriptionKey: "steps.pullThrough",
      duration: 0.8,
      keyframes: [
        { time: 0, hookPosition: [0, 0, 0], hookRotation: [-0.7, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 1, 0], [0, 0, 0], [0.5, 0.5, 0]] },
        { time: 0.4, hookPosition: [0, 1, 0], hookRotation: [-0.2, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 1.5, 0], [0, 1, 0], [0.3, 1.2, 0]] },
        { time: 0.8, hookPosition: [0, 2, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 2, 0], [0.3, 1.5, 0], [0.5, 1, 0]] },
      ],
    },
    {
      descriptionKey: "steps.pullThrough2of3",
      duration: 1.0,
      keyframes: [
        { time: 0, hookPosition: [0, 2, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2, 0], [0.3, 1.5, 0], [0.5, 1, 0]] },
        { time: 0.5, hookPosition: [0, 2.3, 0], hookRotation: [0.15, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2.6, 0], [0, 2.3, 0], [0.3, 1.8, 0], [0.5, 1, 0]] },
        { time: 1.0, hookPosition: [0, 2.5, 0], hookRotation: [0.2, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2.8, 0], [0, 2.5, 0], [0.3, 2, 0], [0.5, 1, 0]] },
      ],
    },
    {
      descriptionKey: "steps.pullThrough2of2",
      duration: 1.2,
      keyframes: [
        { time: 0, hookPosition: [0, 2.5, 0], hookRotation: [0.2, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2.8, 0], [0, 2.5, 0], [0.3, 2, 0], [0.5, 1, 0]] },
        { time: 0.6, hookPosition: [0, 3, 0], hookRotation: [0.3, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 3, 0], [0, 3, 0], [0.3, 2.2, 0], [0.5, 1, 0]] },
        { time: 1.2, hookPosition: [0, 3.5, 0], hookRotation: [0.4, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 3.2, 0], [0, 3.5, 0], [0.3, 2.5, 0], [0.5, 1, 0]] },
      ],
    },
  ],
};

export const dcColorAnimation: StitchAnimation = {
  id: "dc_color",
  hasColorChange: true,
  totalDuration: 5.0,
  steps: [
    ...dcAnimation.steps.slice(0, 4),
    {
      descriptionKey: "steps.pullThrough2of2ColorChange",
      duration: 1.5,
      keyframes: [
        { time: 0, hookPosition: [0, 2.5, 0], hookRotation: [0.2, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2.8, 0], [0, 2.5, 0]], yarnBControlPoints: [[2, 3, 0], [1, 2.5, 0], [0.3, 2, 0]] },
        { time: 1.5, hookPosition: [0, 3.5, 0], hookRotation: [0.4, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2.8, 0], [0, 2, 0]], yarnBControlPoints: [[2, 3, 0], [1, 3.2, 0], [0, 3.5, 0]] },
      ],
    },
  ],
};
