import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { App } from "@/app/App";
import "@/shared/i18n/config";

describe("app shell routing", () => {
  it("renders the editor page on the root route", () => {
    window.history.replaceState({}, "", "/");

    render(<App />);

    expect(
      screen.getByRole("heading", { name: "Pattern Editor" })
    ).toBeInTheDocument();
  });

  it("navigates from editor to tutorial", async () => {
    const user = userEvent.setup();

    window.history.replaceState({}, "", "/");

    render(<App />);

    await user.click(screen.getByRole("link", { name: "Start Tutorial" }));

    expect(screen.getByRole("heading", { name: "Tutorial" })).toBeInTheDocument();
  });
});
