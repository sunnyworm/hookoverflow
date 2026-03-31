import type { StitchAnimation } from "./types";
import { scAnimation, scColorAnimation } from "./sc";
import { chAnimation, chColorAnimation } from "./ch";
import { slstAnimation, slstColorAnimation } from "./slst";
import { hdcAnimation, hdcColorAnimation } from "./hdc";
import { dcAnimation, dcColorAnimation } from "./dc";
import { magicRingAnimation } from "./magicRing";
import { increaseAnimation } from "./increase";

const ANIMATION_REGISTRY: Record<string, StitchAnimation> = {
  sc: scAnimation,
  sc_color: scColorAnimation,
  ch: chAnimation,
  ch_color: chColorAnimation,
  sl_st: slstAnimation,
  sl_st_color: slstColorAnimation,
  hdc: hdcAnimation,
  hdc_color: hdcColorAnimation,
  dc: dcAnimation,
  dc_color: dcColorAnimation,
  magic_ring: magicRingAnimation,
  increase: increaseAnimation,
};

export const ALL_ANIMATION_IDS = Object.keys(ANIMATION_REGISTRY);

export function getAnimation(id: string): StitchAnimation | undefined {
  return ANIMATION_REGISTRY[id];
}

export type { StitchAnimation, AnimationStep, AnimationKeyframe } from "./types";
