import type { PresetId } from "@/lib/animation/preset-types";
import { sanitizePresetControlValue } from "@/lib/animation/preset-controls";
import {
  DEFAULT_STUDIO_STATE,
  clampText,
  sanitizeHexColor,
  sanitizePresetId,
} from "@/lib/state/studio-state";

export interface SerializableStudioState {
  text: string;
  presetId: PresetId;
  bgColor: string;
  textColor: string;
  speed: number;
  timing: number;
}

export const parseStudioStateFromSearch = (
  search: string,
): Partial<SerializableStudioState> => {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);

  const text = params.get("t");
  const preset = params.get("p");
  const background = params.get("bg");
  const foreground = params.get("fg");
  const speed = params.get("sp");
  const timing = params.get("tm");

  const parsedState: Partial<SerializableStudioState> = {};

  if (text !== null) {
    parsedState.text = clampText(text);
  }

  if (preset !== null) {
    parsedState.presetId = sanitizePresetId(preset);
  }

  if (background !== null) {
    parsedState.bgColor = sanitizeHexColor(background, DEFAULT_STUDIO_STATE.bgColor);
  }

  if (foreground !== null) {
    parsedState.textColor = sanitizeHexColor(foreground, DEFAULT_STUDIO_STATE.textColor);
  }

  const activePresetId = parsedState.presetId ?? DEFAULT_STUDIO_STATE.presetId;

  if (speed !== null) {
    parsedState.speed = sanitizePresetControlValue(
      activePresetId,
      "speed",
      Number(speed),
      DEFAULT_STUDIO_STATE.controlsByPreset[activePresetId].speed,
    );
  }

  if (timing !== null) {
    parsedState.timing = sanitizePresetControlValue(
      activePresetId,
      "timing",
      Number(timing),
      DEFAULT_STUDIO_STATE.controlsByPreset[activePresetId].timing,
    );
  }

  return parsedState;
};

export const serializeStudioStateToSearch = (
  state: SerializableStudioState,
): string => {
  const params = new URLSearchParams();

  params.set("t", clampText(state.text));
  params.set("p", sanitizePresetId(state.presetId));
  params.set("bg", sanitizeHexColor(state.bgColor, DEFAULT_STUDIO_STATE.bgColor).slice(1));
  params.set("fg", sanitizeHexColor(state.textColor, DEFAULT_STUDIO_STATE.textColor).slice(1));
  params.set(
    "sp",
    String(
      sanitizePresetControlValue(
        state.presetId,
        "speed",
        state.speed,
        DEFAULT_STUDIO_STATE.controlsByPreset[state.presetId].speed,
      ),
    ),
  );
  params.set(
    "tm",
    String(
      sanitizePresetControlValue(
        state.presetId,
        "timing",
        state.timing,
        DEFAULT_STUDIO_STATE.controlsByPreset[state.presetId].timing,
      ),
    ),
  );

  return params.toString();
};
