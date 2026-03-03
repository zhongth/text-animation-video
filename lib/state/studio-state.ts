import { PRESET_IDS, type PresetId } from "@/lib/animation/preset-types";
import {
  createDefaultPresetControls,
  sanitizePresetControlValue,
  type PresetControlKey,
  type PresetControlsById,
  type PresetControlValues,
} from "@/lib/animation/preset-controls";

export const MAX_TEXT_LENGTH = 40;

export type StudioMode = "edit" | "preview_playing" | "preview_ended";

export interface StudioState {
  text: string;
  presetId: PresetId;
  bgColor: string;
  textColor: string;
  controlsByPreset: PresetControlsById;
  mode: StudioMode;
  runId: number;
}

export const DEFAULT_STUDIO_STATE: StudioState = {
  text: "Make text cinematic",
  presetId: "fade-up",
  bgColor: "#ffffff",
  textColor: "#1e1e1e",
  controlsByPreset: createDefaultPresetControls(),
  mode: "edit",
  runId: 0,
};

const PRESET_ID_SET = new Set<PresetId>(PRESET_IDS);
const HEX_COLOR = /^#?[0-9a-fA-F]{6}$/;

export const clampText = (value: string): string => value.slice(0, MAX_TEXT_LENGTH);

export const sanitizeHexColor = (value: string, fallback: string): string => {
  if (!HEX_COLOR.test(value)) {
    return fallback;
  }

  return `#${value.replace("#", "").toLowerCase()}`;
};

export const sanitizePresetId = (
  value: string,
  fallback: PresetId = DEFAULT_STUDIO_STATE.presetId,
): PresetId => {
  if (PRESET_ID_SET.has(value as PresetId)) {
    return value as PresetId;
  }

  return fallback;
};

type EditableStateKeys = Pick<
  StudioState,
  "text" | "presetId" | "bgColor" | "textColor" | "controlsByPreset"
>;

const withEditMode = (
  currentState: StudioState,
  nextState: EditableStateKeys,
): StudioState => {
  if (
    currentState.text === nextState.text &&
    currentState.presetId === nextState.presetId &&
    currentState.bgColor === nextState.bgColor &&
    currentState.textColor === nextState.textColor &&
    currentState.controlsByPreset === nextState.controlsByPreset
  ) {
    return currentState;
  }

  return {
    ...currentState,
    ...nextState,
    mode: "edit",
    runId: currentState.runId + 1,
  };
};

export type StudioAction =
  | {
      type: "hydrate";
      payload: Partial<
        Pick<StudioState, "text" | "presetId" | "bgColor" | "textColor"> & {
          speed: number;
          timing: number;
        }
      >;
    }
  | { type: "set_text"; payload: string }
  | { type: "set_preset"; payload: PresetId }
  | { type: "set_background"; payload: string }
  | { type: "set_text_color"; payload: string }
  | { type: "set_preset_control"; payload: { control: PresetControlKey; value: number } }
  | { type: "start_preview" }
  | { type: "end_preview" }
  | { type: "replay_effect" }
  | { type: "reset_to_edit" };

export const createDefaultStudioState = (): StudioState => ({
  ...DEFAULT_STUDIO_STATE,
  controlsByPreset: createDefaultPresetControls(),
});

export const getPresetControls = (
  state: StudioState,
  presetId: PresetId = state.presetId,
): PresetControlValues => state.controlsByPreset[presetId];

export const studioReducer = (
  state: StudioState,
  action: StudioAction,
): StudioState => {
  switch (action.type) {
    case "hydrate": {
      const nextPresetId =
        action.payload.presetId !== undefined
          ? sanitizePresetId(action.payload.presetId, state.presetId)
          : state.presetId;

      const currentControls = state.controlsByPreset[nextPresetId];
      const nextControls = {
        speed:
          action.payload.speed !== undefined
            ? sanitizePresetControlValue(
                nextPresetId,
                "speed",
                action.payload.speed,
                currentControls.speed,
              )
            : currentControls.speed,
        timing:
          action.payload.timing !== undefined
            ? sanitizePresetControlValue(
                nextPresetId,
                "timing",
                action.payload.timing,
                currentControls.timing,
              )
            : currentControls.timing,
      };

      const controlsChanged =
        nextControls.speed !== currentControls.speed ||
        nextControls.timing !== currentControls.timing;

      return withEditMode(state, {
        text: clampText(action.payload.text ?? state.text),
        presetId: nextPresetId,
        bgColor:
          action.payload.bgColor !== undefined
            ? sanitizeHexColor(action.payload.bgColor, state.bgColor)
            : state.bgColor,
        textColor:
          action.payload.textColor !== undefined
            ? sanitizeHexColor(action.payload.textColor, state.textColor)
            : state.textColor,
        controlsByPreset: controlsChanged
          ? {
              ...state.controlsByPreset,
              [nextPresetId]: nextControls,
            }
          : state.controlsByPreset,
      });
    }
    case "set_text": {
      return withEditMode(state, {
        text: clampText(action.payload),
        presetId: state.presetId,
        bgColor: state.bgColor,
        textColor: state.textColor,
        controlsByPreset: state.controlsByPreset,
      });
    }
    case "set_preset": {
      return withEditMode(state, {
        text: state.text,
        presetId: action.payload,
        bgColor: state.bgColor,
        textColor: state.textColor,
        controlsByPreset: state.controlsByPreset,
      });
    }
    case "set_background": {
      return withEditMode(state, {
        text: state.text,
        presetId: state.presetId,
        bgColor: sanitizeHexColor(action.payload, state.bgColor),
        textColor: state.textColor,
        controlsByPreset: state.controlsByPreset,
      });
    }
    case "set_text_color": {
      return withEditMode(state, {
        text: state.text,
        presetId: state.presetId,
        bgColor: state.bgColor,
        textColor: sanitizeHexColor(action.payload, state.textColor),
        controlsByPreset: state.controlsByPreset,
      });
    }
    case "set_preset_control": {
      const currentControls = state.controlsByPreset[state.presetId];
      const nextValue = sanitizePresetControlValue(
        state.presetId,
        action.payload.control,
        action.payload.value,
        currentControls[action.payload.control],
      );

      if (nextValue === currentControls[action.payload.control]) {
        return state;
      }

      return withEditMode(state, {
        text: state.text,
        presetId: state.presetId,
        bgColor: state.bgColor,
        textColor: state.textColor,
        controlsByPreset: {
          ...state.controlsByPreset,
          [state.presetId]: {
            ...currentControls,
            [action.payload.control]: nextValue,
          },
        },
      });
    }
    case "start_preview": {
      return {
        ...state,
        mode: "preview_playing",
      };
    }
    case "end_preview": {
      return {
        ...state,
        mode: "preview_ended",
      };
    }
    case "replay_effect": {
      return {
        ...state,
        mode: "edit",
        runId: state.runId + 1,
      };
    }
    case "reset_to_edit": {
      return {
        ...state,
        mode: "edit",
      };
    }
    default: {
      return state;
    }
  }
};
