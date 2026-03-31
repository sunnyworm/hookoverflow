import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProgressBar } from "@/features/tutorial/components/ProgressBar";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) => {
      if (key === "progress.percentDone") {
        return `${opts?.percent}% done`;
      }
      if (key === "progress.round") {
        return `Round ${opts?.current} of ${opts?.total}`;
      }
      return key;
    },
  }),
}));

describe("ProgressBar", () => {
  it("displays percentage", () => {
    render(
      <ProgressBar
        currentStep={5}
        totalSteps={20}
        completedRounds={1}
        totalRounds={6}
      />,
    );
    expect(screen.getByText("25% done")).toBeInTheDocument();
  });

  it("displays round info", () => {
    render(
      <ProgressBar
        currentStep={5}
        totalSteps={20}
        completedRounds={1}
        totalRounds={6}
      />,
    );
    expect(screen.getByText("Round 1 of 6")).toBeInTheDocument();
  });

  it("renders progress bar with correct width", () => {
    const { container } = render(
      <ProgressBar
        currentStep={10}
        totalSteps={20}
        completedRounds={3}
        totalRounds={6}
      />,
    );
    const bar = container.querySelector("[data-testid='progress-fill']");
    expect(bar).toHaveStyle({ width: "50%" });
  });
});
