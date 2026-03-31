import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RoundSettings } from "@/features/pattern-editor/components/RoundSettings";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        "settings.rounds": "Rounds",
        "settings.totalStitches": "Total Stitches",
        "settings.hookSize": "Hook Size",
        "settings.yarnWeight": "Yarn Weight",
      };
      return translations[key] ?? key;
    },
  }),
}));

describe("RoundSettings", () => {
  it("displays current round count", () => {
    render(
      <RoundSettings
        roundCount={6}
        totalStitches={126}
        hookSize="3.0mm"
        yarnWeight="Medium"
        onRoundCountChange={vi.fn()}
      />,
    );
    expect(screen.getByText("Rounds")).toBeInTheDocument();
    const input = screen.getByDisplayValue("6");
    expect(input).toBeInTheDocument();
  });

  it("displays total stitch count", () => {
    render(
      <RoundSettings
        roundCount={6}
        totalStitches={126}
        hookSize="3.0mm"
        yarnWeight="Medium"
        onRoundCountChange={vi.fn()}
      />,
    );
    expect(screen.getByText("126")).toBeInTheDocument();
  });

  it("calls onRoundCountChange when input changes", async () => {
    const onRoundCountChange = vi.fn();
    render(
      <RoundSettings
        roundCount={6}
        totalStitches={126}
        hookSize="3.0mm"
        yarnWeight="Medium"
        onRoundCountChange={onRoundCountChange}
      />,
    );
    const input = screen.getByDisplayValue("6");
    await userEvent.clear(input);
    await userEvent.type(input, "8");
    expect(onRoundCountChange).toHaveBeenCalledWith(8);
  });

  it("clamps round count to minimum 1", async () => {
    const onRoundCountChange = vi.fn();
    render(
      <RoundSettings
        roundCount={6}
        totalStitches={126}
        hookSize="3.0mm"
        yarnWeight="Medium"
        onRoundCountChange={onRoundCountChange}
      />,
    );
    const input = screen.getByDisplayValue("6");
    await userEvent.clear(input);
    await userEvent.type(input, "0");
    expect(onRoundCountChange).toHaveBeenCalledWith(1);
  });

  it("associates the rounds label with the input", () => {
    render(
      <RoundSettings
        roundCount={6}
        totalStitches={126}
        hookSize="3.0mm"
        yarnWeight="Medium"
        onRoundCountChange={vi.fn()}
      />,
    );

    expect(screen.getByLabelText("Rounds")).toHaveValue(6);
  });
});
