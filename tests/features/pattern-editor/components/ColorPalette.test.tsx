import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ColorPalette } from "@/features/pattern-editor/components/ColorPalette";
import type { ColorEntry } from "@/shared/types/pattern";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) => {
      const translations: Record<string, string> = {
        "palette.title": "Color Palette",
        "palette.addColor": "Add Color",
        "palette.removeColor": "Remove",
      };
      let result = translations[key] ?? key;
      if (opts) {
        for (const [k, v] of Object.entries(opts)) {
          result = result.replace(`{{${k}}}`, String(v));
        }
      }
      return result;
    },
  }),
}));

describe("ColorPalette", () => {
  const defaultColors: ColorEntry[] = [
    { index: 0, name: "White", hex: "#FFFFFF" },
    { index: 1, name: "Blue", hex: "#0000FF" },
  ];

  it("renders all colors", () => {
    render(
      <ColorPalette
        colors={defaultColors}
        activeIndex={0}
        onSelect={vi.fn()}
        onAdd={vi.fn()}
        onRemove={vi.fn()}
        onUpdate={vi.fn()}
      />,
    );
    expect(screen.getByText("Color Palette")).toBeInTheDocument();
    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBeGreaterThanOrEqual(3);
  });

  it("calls onSelect when a color is clicked", async () => {
    const onSelect = vi.fn();
    render(
      <ColorPalette
        colors={defaultColors}
        activeIndex={0}
        onSelect={onSelect}
        onAdd={vi.fn()}
        onRemove={vi.fn()}
        onUpdate={vi.fn()}
      />,
    );
    const colorButtons = screen.getAllByRole("button", { name: /color/i });
    await userEvent.click(colorButtons[1]!);
    expect(onSelect).toHaveBeenCalledWith(1);
  });

  it("calls onAdd when add button is clicked", async () => {
    const onAdd = vi.fn();
    render(
      <ColorPalette
        colors={defaultColors}
        activeIndex={0}
        onSelect={vi.fn()}
        onAdd={onAdd}
        onRemove={vi.fn()}
        onUpdate={vi.fn()}
      />,
    );
    await userEvent.click(screen.getByText("Add Color"));
    expect(onAdd).toHaveBeenCalled();
  });

  it("disables add button when 3 colors are present", () => {
    const threeColors: ColorEntry[] = [
      ...defaultColors,
      { index: 2, name: "Red", hex: "#FF0000" },
    ];
    render(
      <ColorPalette
        colors={threeColors}
        activeIndex={0}
        onSelect={vi.fn()}
        onAdd={vi.fn()}
        onRemove={vi.fn()}
        onUpdate={vi.fn()}
      />,
    );
    expect(screen.getByText("Add Color").closest("button")).toBeDisabled();
  });

  it("shows active indicator on selected color", () => {
    render(
      <ColorPalette
        colors={defaultColors}
        activeIndex={1}
        onSelect={vi.fn()}
        onAdd={vi.fn()}
        onRemove={vi.fn()}
        onUpdate={vi.fn()}
      />,
    );
    const colorButtons = screen.getAllByRole("button", { name: /color/i });
    expect(colorButtons[1]).toHaveAttribute("aria-pressed", "true");
  });
});
