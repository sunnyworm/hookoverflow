import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StepNavigator } from "@/features/tutorial/components/StepNavigator";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe("StepNavigator", () => {
  it("disables prev button on first step", () => {
    render(
      <StepNavigator
        currentStep={0}
        totalSteps={10}
        onPrev={vi.fn()}
        onNext={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("controls.prevStep")).toBeDisabled();
  });

  it("disables next button on last step", () => {
    render(
      <StepNavigator
        currentStep={9}
        totalSteps={10}
        onPrev={vi.fn()}
        onNext={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("controls.nextStep")).toBeDisabled();
  });

  it("calls onNext when next button is clicked", async () => {
    const onNext = vi.fn();
    render(
      <StepNavigator
        currentStep={0}
        totalSteps={10}
        onPrev={vi.fn()}
        onNext={onNext}
      />,
    );
    await userEvent.click(screen.getByLabelText("controls.nextStep"));
    expect(onNext).toHaveBeenCalled();
  });

  it("calls onPrev when prev button is clicked", async () => {
    const onPrev = vi.fn();
    render(
      <StepNavigator
        currentStep={5}
        totalSteps={10}
        onPrev={onPrev}
        onNext={vi.fn()}
      />,
    );
    await userEvent.click(screen.getByLabelText("controls.prevStep"));
    expect(onPrev).toHaveBeenCalled();
  });
});
