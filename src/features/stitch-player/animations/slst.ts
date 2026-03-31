import type { StitchAnimation } from "./types";

export const slstAnimation: StitchAnimation = {
  id: "sl_st",
  hasColorChange: false,
  totalDuration: 2.5,
  steps: [
    {
      descriptionKey: "steps.insert",
      duration: 0.8,
      keyframes: [
        { time: 0, hookPosition: [0, 2, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0, 2, 0]] },
        { time: 0.4, hookPosition: [0, 1, 0], hookRotation: [-0.4, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 1, 0]] },
        { time: 0.8, hookPosition: [0, 0, 0], hookRotation: [-0.7, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 1.5, 0], [0, 0, 0]] },
      ],
    },
    {
      descriptionKey: "steps.yarnOver",
      duration: 0.7,
      keyframes: [
        { time: 0, hookPosition: [0, 0, 0], hookRotation: [-0.7, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 1.5, 0], [0, 0, 0]] },
        { time: 0.7, hookPosition: [0, 0, 0], hookRotation: [-0.3, 0, -0.5], yarnControlPoints: [[-2, 3, 0], [-1, 1, 0], [0, 0, 0], [0.3, 0.5, 0]] },
      ],
    },
    {
      descriptionKey: "steps.pullThroughAll",
      duration: 1.0,
      keyframes: [
        { time: 0, hookPosition: [0, 0, 0], hookRotation: [-0.3, 0, -0.5], yarnControlPoints: [[-2, 3, 0], [-1, 1, 0], [0, 0, 0], [0.3, 0.5, 0]] },
        { time: 0.5, hookPosition: [0, 1.5, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 1.5, 0], [0.3, 1, 0]] },
        { time: 1.0, hookPosition: [0, 2.5, 0], hookRotation: [0.2, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2.8, 0], [0, 2.5, 0], [0.3, 1.5, 0], [0.5, 0.5, 0]] },
      ],
    },
  ],
};

export const slstColorAnimation: StitchAnimation = {
  id: "sl_st_color",
  hasColorChange: true,
  totalDuration: 3.0,
  steps: [
    ...slstAnimation.steps.slice(0, 2),
    {
      descriptionKey: "steps.pullThroughAllColorChange",
      duration: 1.5,
      keyframes: [
        { time: 0, hookPosition: [0, 0, 0], hookRotation: [-0.3, 0, -0.5], yarnControlPoints: [[-2, 3, 0], [-1, 1, 0], [0, 0, 0]], yarnBControlPoints: [[2, 3, 0], [1, 1.5, 0], [0.3, 0.5, 0]] },
        { time: 1.5, hookPosition: [0, 2.5, 0], hookRotation: [0.2, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0, 1.5, 0]], yarnBControlPoints: [[2, 3, 0], [1, 2.8, 0], [0, 2.5, 0]] },
      ],
    },
  ],
};
