import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PresetRail } from "@/components/studio/PresetRail";
import type { PresetDefinition } from "@/lib/animation/preset-types";

const renderLiveMock = vi.fn(() => <span data-testid="hover-preview">Preview</span>);

const presets: PresetDefinition[] = [
  {
    id: "fade-up",
    label: "Fade Up",
    description: "Classic rise and settle for bold headlines.",
    liveDurationMs: 3000,
    renderLive: renderLiveMock,
    renderRemotion: () => null,
  },
];

describe("PresetRail", () => {
  beforeEach(() => {
    renderLiveMock.mockClear();
  });

  it("renders each card with only the animation name", () => {
    render(
      <PresetRail activePresetId="fade-up" presets={presets} onSelect={vi.fn()} />,
    );

    expect(screen.getByRole("button", { name: "Fade Up" })).toBeInTheDocument();
    expect(
      screen.queryByText("Classic rise and settle for bold headlines."),
    ).not.toBeInTheDocument();
  });

  it("runs the hover preview once for each hover entry", () => {
    render(
      <PresetRail activePresetId="fade-up" presets={presets} onSelect={vi.fn()} />,
    );

    const card = screen.getByRole("button", { name: "Fade Up" });

    fireEvent.mouseEnter(card);
    expect(renderLiveMock).toHaveBeenCalledTimes(1);
    expect(renderLiveMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: "Fade Up",
        textColor: "#000000",
        bgColor: "#ffffff",
        playOnce: true,
      }),
    );

    fireEvent.mouseMove(card);
    expect(renderLiveMock).toHaveBeenCalledTimes(1);

    fireEvent.mouseLeave(card);
    fireEvent.mouseEnter(card);
    expect(renderLiveMock).toHaveBeenCalledTimes(2);
  });
});
