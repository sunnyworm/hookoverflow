import { create } from "zustand";
import type { PatternDefinition, Round, Stitch } from "@/shared/types/pattern";
import { createDefaultPattern, StitchType } from "@/shared/types/pattern";
import { getStitchCountForRound, getTotalStitches } from "@/shared/utils/roundCalculation";

export type AppMode = "editor" | "tutorial";

interface PatternStoreState {
  pattern: PatternDefinition;
  activeColorIndex: number;
  mode: AppMode;
  currentStepIndex: number;
}

interface PatternStoreActions {
  setRoundCount: (count: number) => void;
  setStitchColor: (round: number, stitchIndex: number, colorIndex: number) => void;
  resetPattern: () => void;
  loadPattern: (pattern: PatternDefinition) => void;
  addColor: (hex: string, name: string) => void;
  removeColor: (colorIndex: number) => void;
  updateColor: (colorIndex: number, hex: string, name: string) => void;
  setActiveColorIndex: (index: number) => void;
  startTutorial: () => void;
  exitTutorial: () => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (index: number) => void;
}

export interface PatternStore extends PatternStoreState, PatternStoreActions {}

const createInitialState = (): PatternStoreState => ({
  pattern: createDefaultPattern(6),
  activeColorIndex: 0,
  mode: "editor",
  currentStepIndex: 0,
});

function buildRound(roundNumber: number): Round {
  const stitchCount = getStitchCountForRound(roundNumber);

  return {
    roundNumber,
    stitches: Array.from({ length: stitchCount }, (): Stitch => ({
      type: StitchType.SC,
      colorIndex: 0,
    })),
    joinMethod: "spiral",
  };
}

export const usePatternStore = create<PatternStore>()((set) => ({
  ...createInitialState(),

  setRoundCount: (count: number) =>
    set((state) => {
      const nextRounds: Round[] = [];

      for (let roundNumber = 1; roundNumber <= count; roundNumber++) {
        const existingRound = state.pattern.rounds[roundNumber - 1];
        const expectedStitchCount = getStitchCountForRound(roundNumber);

        if (!existingRound) {
          nextRounds.push(buildRound(roundNumber));
          continue;
        }

        if (existingRound.stitches.length === expectedStitchCount) {
          nextRounds.push(existingRound);
          continue;
        }

        if (existingRound.stitches.length > expectedStitchCount) {
          nextRounds.push({
            ...existingRound,
            stitches: existingRound.stitches.slice(0, expectedStitchCount),
          });
          continue;
        }

        nextRounds.push({
          ...existingRound,
          stitches: [
            ...existingRound.stitches,
            ...Array.from(
              { length: expectedStitchCount - existingRound.stitches.length },
              (): Stitch => ({ type: StitchType.SC, colorIndex: 0 }),
            ),
          ],
        });
      }

      return {
        pattern: {
          ...state.pattern,
          rounds: nextRounds,
          metadata: {
            ...state.pattern.metadata,
            totalRounds: count,
            totalStitches: getTotalStitches(count),
          },
        },
      };
    }),

  setStitchColor: (round, stitchIndex, colorIndex) =>
    set((state) => {
      const roundIndex = round - 1;
      const targetRound = state.pattern.rounds[roundIndex];

      if (!targetRound || stitchIndex < 0 || stitchIndex >= targetRound.stitches.length) {
        return state;
      }

      return {
        pattern: {
          ...state.pattern,
          rounds: state.pattern.rounds.map((currentRound, currentRoundIndex) => {
            if (currentRoundIndex !== roundIndex) {
              return currentRound;
            }

            return {
              ...currentRound,
              stitches: currentRound.stitches.map((stitch, currentStitchIndex) => {
                if (currentStitchIndex !== stitchIndex) {
                  return stitch;
                }

                return {
                  ...stitch,
                  colorIndex,
                };
              }),
            };
          }),
        },
      };
    }),

  resetPattern: () =>
    set(() => ({
      ...createInitialState(),
    })),

  loadPattern: (pattern) =>
    set((state) => ({
      ...state,
      pattern,
    })),

  addColor: (hex, name) =>
    set((state) => {
      if (state.pattern.palette.colors.length >= 3) {
        return state;
      }

      const nextIndex = state.pattern.palette.colors.length;

      return {
        pattern: {
          ...state.pattern,
          palette: {
            colors: [
              ...state.pattern.palette.colors,
              { index: nextIndex, hex, name },
            ],
          },
        },
      };
    }),

  removeColor: (colorIndex) =>
    set((state) => {
      if (state.pattern.palette.colors.length <= 1) {
        return state;
      }

      const colors = state.pattern.palette.colors
        .filter((color) => color.index !== colorIndex)
        .map((color, index) => ({
          ...color,
          index,
        }));

      return {
        pattern: {
          ...state.pattern,
          palette: { colors },
          rounds: state.pattern.rounds.map((round) => ({
            ...round,
            stitches: round.stitches.map((stitch) => ({
              ...stitch,
              colorIndex:
                stitch.colorIndex === colorIndex
                  ? 0
                  : stitch.colorIndex > colorIndex
                    ? stitch.colorIndex - 1
                    : stitch.colorIndex,
            })),
          })),
        },
        activeColorIndex:
          state.activeColorIndex >= colors.length ? 0 : state.activeColorIndex,
      };
    }),

  updateColor: (colorIndex, hex, name) =>
    set((state) => ({
      pattern: {
        ...state.pattern,
        palette: {
          colors: state.pattern.palette.colors.map((color) =>
            color.index === colorIndex ? { ...color, hex, name } : color,
          ),
        },
      },
    })),

  setActiveColorIndex: (index) =>
    set(() => ({
      activeColorIndex: index,
    })),

  startTutorial: () =>
    set(() => ({
      mode: "tutorial",
      currentStepIndex: 0,
    })),

  exitTutorial: () =>
    set(() => ({
      mode: "editor",
    })),

  nextStep: () =>
    set((state) => ({
      currentStepIndex: state.currentStepIndex + 1,
    })),

  prevStep: () =>
    set((state) => ({
      currentStepIndex: Math.max(0, state.currentStepIndex - 1),
    })),

  goToStep: (index) =>
    set(() => ({
      currentStepIndex: Math.max(0, index),
    })),
}));
