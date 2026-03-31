import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TutorialSettings } from "@/features/tutorial/components/TutorialSettings";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

const defaultProps = {
  autoPlay: true,
  showText: true,
  roundPause: true,
  speed: 1,
  onAutoPlayChange: vi.fn(),
  onShowTextChange: vi.fn(),
  onRoundPauseChange: vi.fn(),
  onSpeedChange: vi.fn(),
};

describe("TutorialSettings", () => {
  it("renders all speed options (0.5×, 1×, 2×)", () => {
    render(<TutorialSettings {...defaultProps} />);
    expect(screen.getByText("0.5×")).toBeInTheDocument();
    expect(screen.getByText("1×")).toBeInTheDocument();
    expect(screen.getByText("2×")).toBeInTheDocument();
  });

  it("calls onSpeedChange when speed dropdown changes", async () => {
    const onSpeedChange = vi.fn();
    render(<TutorialSettings {...defaultProps} onSpeedChange={onSpeedChange} />);
    const select = screen.getByDisplayValue("1×");
    await userEvent.selectOptions(select, "2");
    expect(onSpeedChange).toHaveBeenCalledWith(2);
  });

  it("calls onAutoPlayChange when checkbox toggled", async () => {
    const onAutoPlayChange = vi.fn();
    render(
      <TutorialSettings {...defaultProps} onAutoPlayChange={onAutoPlayChange} />,
    );
    const checkbox = screen.getByRole("checkbox", { name: /autoPlay/i });
    await userEvent.click(checkbox);
    expect(onAutoPlayChange).toHaveBeenCalledWith(false);
  });

  it("calls onShowTextChange when checkbox toggled", async () => {
    const onShowTextChange = vi.fn();
    render(
      <TutorialSettings {...defaultProps} onShowTextChange={onShowTextChange} />,
    );
    const checkbox = screen.getByRole("checkbox", { name: /showText/i });
    await userEvent.click(checkbox);
    expect(onShowTextChange).toHaveBeenCalledWith(false);
  });

  it("calls onRoundPauseChange when checkbox toggled", async () => {
    const onRoundPauseChange = vi.fn();
    render(
      <TutorialSettings {...defaultProps} onRoundPauseChange={onRoundPauseChange} />,
    );
    const checkbox = screen.getByRole("checkbox", { name: /roundPause/i });
    await userEvent.click(checkbox);
    expect(onRoundPauseChange).toHaveBeenCalledWith(false);
  });
});
