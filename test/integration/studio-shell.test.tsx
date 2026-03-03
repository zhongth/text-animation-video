import React, { forwardRef, useImperativeHandle, useRef } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { StudioShell } from "@/components/studio/StudioShell";

const replaceMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
  usePathname: () => "/",
}));

vi.mock("@remotion/player", () => ({
  Player: forwardRef(function MockPlayer(_props, ref) {
    const endedListeners = useRef<Array<(event: { detail: undefined }) => void>>([]);

    useImperativeHandle(ref, () => ({
      addEventListener: (name: string, callback: (event: { detail: undefined }) => void) => {
        if (name === "ended") {
          endedListeners.current.push(callback);
        }
      },
      removeEventListener: (
        name: string,
        callback: (event: { detail: undefined }) => void,
      ) => {
        if (name === "ended") {
          endedListeners.current = endedListeners.current.filter((cb) => cb !== callback);
        }
      },
    }));

    return (
      <div data-testid="mock-player">
        <button
          type="button"
          onClick={() =>
            endedListeners.current.forEach((listener) => listener({ detail: undefined }))
          }
        >
          End preview
        </button>
      </div>
    );
  }),
}));

describe("StudioShell integration", () => {
  beforeEach(() => {
    replaceMock.mockClear();
    window.history.replaceState(null, "", "/");
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("updates text live and increments run id", async () => {
    render(<StudioShell />);

    const input = screen.getByLabelText("Animation text");
    const initialRunId = screen.getByTestId("live-preview").getAttribute("data-run-id");

    await userEvent.type(input, " now");

    expect(screen.getByText("23/40")).toBeInTheDocument();
    expect(screen.getByTestId("live-preview").getAttribute("data-run-id")).not.toBe(
      initialRunId,
    );
  });

  it("updates preset and colors while syncing URL", async () => {
    render(<StudioShell />);

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalled();
    });
    replaceMock.mockClear();

    await userEvent.click(screen.getByRole("button", { name: /Fade Through/i }));

    const selected = screen.getByRole("button", { name: /Fade Through/i });
    expect(selected).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(screen.getByRole("button", { name: "Color settings" }));
    fireEvent.change(screen.getByLabelText("Background color"), {
      target: { value: "#112233" },
    });

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalled();
    });

    const latestUrl = String(replaceMock.mock.calls.at(-1)?.[0] ?? "");
    expect(latestUrl).toContain("p=fade-through");
    expect(latestUrl).toContain("bg=112233");
  });

  it("runs preview and supports replay", async () => {
    render(<StudioShell />);

    await userEvent.click(screen.getByRole("button", { name: "Preview animation" }));

    expect(screen.getByRole("button", { name: "Preview playing" })).toBeDisabled();
    expect(screen.getByTestId("player-preview")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "End preview" }));
    expect(screen.getByRole("button", { name: "Replay animation" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Replay animation" }));
    expect(screen.getByRole("button", { name: "Preview playing" })).toBeDisabled();
  });
});
