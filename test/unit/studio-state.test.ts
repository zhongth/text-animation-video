import { describe, expect, it } from "vitest";

import {
  MAX_TEXT_LENGTH,
  createDefaultStudioState,
  sanitizeHexColor,
  studioReducer,
} from "@/lib/state/studio-state";

describe("studio-state reducer", () => {
  it("enforces the 40 character text limit", () => {
    const longText = "x".repeat(MAX_TEXT_LENGTH + 20);
    const state = createDefaultStudioState();

    const next = studioReducer(state, { type: "set_text", payload: longText });

    expect(next.text).toHaveLength(MAX_TEXT_LENGTH);
    expect(next.runId).toBe(state.runId + 1);
    expect(next.mode).toBe("edit");
  });

  it("switches to preview states", () => {
    const state = createDefaultStudioState();

    const started = studioReducer(state, { type: "start_preview" });
    const ended = studioReducer(started, { type: "end_preview" });

    expect(started.mode).toBe("preview_playing");
    expect(ended.mode).toBe("preview_ended");
  });

  it("replays effect by returning to edit mode and bumping runId", () => {
    const state = studioReducer(createDefaultStudioState(), { type: "start_preview" });
    const replayed = studioReducer(state, { type: "replay_effect" });

    expect(replayed.mode).toBe("edit");
    expect(replayed.runId).toBe(state.runId + 1);
  });

  it("does not increment runId if editable value is unchanged", () => {
    const state = createDefaultStudioState();

    const next = studioReducer(state, { type: "set_text", payload: state.text });

    expect(next.runId).toBe(state.runId);
  });

  it("normalizes hex color values", () => {
    expect(sanitizeHexColor("ABCDEF", "#111111")).toBe("#abcdef");
    expect(sanitizeHexColor("#A0b1C2", "#111111")).toBe("#a0b1c2");
    expect(sanitizeHexColor("invalid", "#111111")).toBe("#111111");
  });

  it("updates active preset controls and increments runId", () => {
    const state = createDefaultStudioState();

    const next = studioReducer(state, {
      type: "set_preset_control",
      payload: { control: "speed", value: 1.6 },
    });

    expect(next.controlsByPreset[next.presetId].speed).toBe(1.6);
    expect(next.runId).toBe(state.runId + 1);
    expect(next.mode).toBe("edit");
  });
});
