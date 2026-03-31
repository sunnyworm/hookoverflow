export function getStitchCountForRound(round: number): number {
  if (round < 1) {
    throw new Error(`Round must be >= 1, got ${round}`);
  }

  return 6 * round;
}

export function getIncreasePositions(round: number): number[] {
  if (round < 1) {
    throw new Error(`Round must be >= 1, got ${round}`);
  }

  if (round === 1) {
    return [];
  }

  const positions: number[] = [];
  for (let group = 0; group < 6; group++) {
    positions.push(group * round + (round - 1));
  }

  return positions;
}

export function isIncreasePosition(round: number, stitchIndex: number): boolean {
  return getIncreasePositions(round).includes(stitchIndex);
}

export function getTotalStitches(roundCount: number): number {
  if (roundCount < 1) {
    return 0;
  }

  return 3 * roundCount * (roundCount + 1);
}
