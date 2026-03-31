import { describe, it, expect } from "vitest";
import {
  polarToCartesian,
  cartesianToPolar,
  hitTestCell,
  getCellPath,
  type RadialGridConfig,
} from "@/features/pattern-editor/hooks/useRadialGrid";

const defaultConfig: RadialGridConfig = {
  centerX: 200,
  centerY: 200,
  innerRadius: 30,
  ringWidth: 25,
  rounds: 6,
};

describe("polarToCartesian", () => {
  it("converts (0, 0) to center + radius on x-axis", () => {
    const [x, y] = polarToCartesian(200, 200, 100, 0);
    expect(x).toBeCloseTo(300);
    expect(y).toBeCloseTo(200);
  });

  it("converts 90 degrees to center + radius on y-axis", () => {
    const [x, y] = polarToCartesian(200, 200, 100, Math.PI / 2);
    expect(x).toBeCloseTo(200);
    expect(y).toBeCloseTo(300);
  });
});

describe("cartesianToPolar", () => {
  it("converts center-right point to angle 0, radius = distance", () => {
    const { angle, radius } = cartesianToPolar(200, 200, 300, 200);
    expect(radius).toBeCloseTo(100);
    expect(angle).toBeCloseTo(0);
  });

  it("converts point below center to angle PI/2", () => {
    const { angle, radius } = cartesianToPolar(200, 200, 200, 300);
    expect(radius).toBeCloseTo(100);
    expect(angle).toBeCloseTo(Math.PI / 2);
  });
});

describe("hitTestCell", () => {
  it("returns null when click is inside inner radius (center hole)", () => {
    const result = hitTestCell(200, 200, defaultConfig);
    expect(result).toBeNull();
  });

  it("returns null when click is outside all rings", () => {
    const result = hitTestCell(500, 500, defaultConfig);
    expect(result).toBeNull();
  });

  it("returns correct round and stitch for a point in round 1", () => {
    const result = hitTestCell(200 + 42, 200, defaultConfig);
    expect(result).not.toBeNull();
    expect(result!.round).toBe(1);
    expect(result!.stitchIndex).toBe(0);
  });

  it("returns correct stitch index based on angle", () => {
    const r = 42;
    const angle = Math.PI / 3;
    const x = 200 + r * Math.cos(angle);
    const y = 200 + r * Math.sin(angle);
    const result = hitTestCell(x, y, defaultConfig);
    expect(result).not.toBeNull();
    expect(result!.round).toBe(1);
    expect(result!.stitchIndex).toBe(1);
  });
});

describe("getCellPath", () => {
  it("returns path data for a valid cell", () => {
    const path = getCellPath(1, 0, defaultConfig);
    expect(path).toBeDefined();
    expect(path.innerRadius).toBeGreaterThan(0);
    expect(path.outerRadius).toBeGreaterThan(path.innerRadius);
    expect(path.startAngle).toBeDefined();
    expect(path.endAngle).toBeGreaterThan(path.startAngle);
  });

  it("round 2 cell has larger radii than round 1", () => {
    const path1 = getCellPath(1, 0, defaultConfig);
    const path2 = getCellPath(2, 0, defaultConfig);
    expect(path2.innerRadius).toBeGreaterThan(path1.innerRadius);
  });
});
