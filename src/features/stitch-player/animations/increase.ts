import type { StitchAnimation } from "./types";
import { scAnimation } from "./sc";

export const increaseAnimation: StitchAnimation = {
  id: "increase",
  hasColorChange: false,
  totalDuration: 5.0,
  steps: [
    { ...scAnimation.steps[0]!, descriptionKey: "steps.insert1of2", duration: 0.8 },
    { ...scAnimation.steps[1]!, descriptionKey: "steps.pullThrough1of2", duration: 0.8 },
    { ...scAnimation.steps[2]!, descriptionKey: "steps.pullThroughAll1of2", duration: 0.8 },
    {
      descriptionKey: "steps.insert2of2",
      duration: 0.8,
      keyframes: [
        { time: 0, hookPosition: [0.3, 3, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 3, 0], [0.3, 3, 0]] },
        { time: 0.4, hookPosition: [0.3, 1.5, 0], hookRotation: [-0.5, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0.3, 1.5, 0]] },
        { time: 0.8, hookPosition: [0.3, 0, 0], hookRotation: [-0.8, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 1.5, 0], [0.3, 0, 0]] },
      ],
    },
    {
      descriptionKey: "steps.pullThrough2of2",
      duration: 0.8,
      keyframes: [
        { time: 0, hookPosition: [0.3, 0, 0], hookRotation: [-0.8, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 1, 0], [0.3, 0, 0], [0.8, 0.5, 0]] },
        { time: 0.8, hookPosition: [0.3, 2, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2, 0], [0.3, 2, 0], [0.6, 1.5, 0]] },
      ],
    },
    {
      descriptionKey: "steps.pullThroughAll2of2",
      duration: 1.0,
      keyframes: [
        { time: 0, hookPosition: [0.3, 2, 0], hookRotation: [0, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 2.5, 0], [0.3, 2, 0], [0.6, 1.5, 0], [0.8, 1, 0]] },
        { time: 1.0, hookPosition: [0.3, 3, 0], hookRotation: [0.3, 0, -0.3], yarnControlPoints: [[-2, 3, 0], [-1, 3, 0], [0.3, 3, 0], [0.6, 2, 0], [0.8, 1, 0]] },
      ],
    },
  ],
};
