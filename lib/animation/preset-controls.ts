import { PRESET_IDS, type PresetId } from "@/lib/animation/preset-types";

export type PresetControlKey = "speed" | "timing";

export interface RangeControlDefinition {
  label: string;
  hint: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

export interface PresetControlDefinition {
  speed: RangeControlDefinition;
  timing: RangeControlDefinition;
}

export interface PresetControlValues {
  speed: number;
  timing: number;
}

export type PresetControlsById = Record<PresetId, PresetControlValues>;

const createSpeedControl = (hint: string): RangeControlDefinition => ({
  label: "Speed",
  hint,
  min: 0.5,
  max: 2,
  step: 0.05,
  defaultValue: 1,
});

export const PRESET_CONTROL_DEFINITIONS: Record<PresetId, PresetControlDefinition> = {
  "fade-up": {
    speed: createSpeedControl("Controls how quickly the phrase settles in."),
    timing: {
      label: "Settle Timing",
      hint: "Adjusts rise and settle pacing.",
      min: 0.7,
      max: 1.5,
      step: 0.05,
      defaultValue: 1,
    },
  },
  "stagger-letters": {
    speed: createSpeedControl("Controls global letter motion speed."),
    timing: {
      label: "Letter Stagger",
      hint: "Changes delay between character entrances.",
      min: 0.5,
      max: 2,
      step: 0.05,
      defaultValue: 1,
    },
  },
  "elastic-rtl": {
    speed: createSpeedControl("Controls right-to-left letter entrance speed."),
    timing: {
      label: "Elastic Stagger",
      hint: "Adjusts delay between incoming letters.",
      min: 0.5,
      max: 2,
      step: 0.05,
      defaultValue: 1,
    },
  },
  "fade-through": {
    speed: createSpeedControl("Controls fade-through transition speed."),
    timing: {
      label: "Through Blend",
      hint: "Adjusts overlap between outgoing and incoming layers.",
      min: 0.6,
      max: 1.8,
      step: 0.05,
      defaultValue: 1,
    },
  },
  "blur-reveal": {
    speed: createSpeedControl("Controls blur-to-sharp reveal speed."),
    timing: {
      label: "Reveal Stagger",
      hint: "Adjusts per-character blur reveal spacing.",
      min: 0.5,
      max: 2,
      step: 0.05,
      defaultValue: 1,
    },
  },
  "gradient-sweep": {
    speed: createSpeedControl("Controls gradient sweep velocity."),
    timing: {
      label: "Sweep Span",
      hint: "Adjusts how long the sweep travels across text.",
      min: 0.6,
      max: 1.9,
      step: 0.05,
      defaultValue: 1,
    },
  },
  "highlight-sweep": {
    speed: createSpeedControl("Controls monochrome highlight velocity."),
    timing: {
      label: "Sweep Width",
      hint: "Adjusts width and travel of the highlight band.",
      min: 0.6,
      max: 1.9,
      step: 0.05,
      defaultValue: 1,
    },
  },
  "encrypted-decode": {
    speed: createSpeedControl("Controls total decode speed."),
    timing: {
      label: "Decode Cadence",
      hint: "Adjusts spacing between symbol-to-text reveal steps.",
      min: 0.6,
      max: 1.9,
      step: 0.05,
      defaultValue: 1,
    },
  },
  "split-rise": {
    speed: createSpeedControl("Controls how fast words rise and settle."),
    timing: {
      label: "Word Stagger",
      hint: "Adjusts delay between word animations.",
      min: 0.5,
      max: 2,
      step: 0.05,
      defaultValue: 1,
    },
  },
  "connected-morph": {
    speed: createSpeedControl("Controls morph and settle speed."),
    timing: {
      label: "Morph Settle",
      hint: "Adjusts compression-to-final settling duration.",
      min: 0.6,
      max: 1.7,
      step: 0.05,
      defaultValue: 1,
    },
  },
  "flip-in": {
    speed: createSpeedControl("Controls overall flip speed."),
    timing: {
      label: "Flip Stagger",
      hint: "Adjusts delay between character flips.",
      min: 0.5,
      max: 2,
      step: 0.05,
      defaultValue: 1,
    },
  },
  "scale-pop": {
    speed: createSpeedControl("Controls pop and settle speed."),
    timing: {
      label: "Pop Hold",
      hint: "Adjusts how long the overshoot settles.",
      min: 0.7,
      max: 1.6,
      step: 0.05,
      defaultValue: 1,
    },
  },
  "wipe-reveal": {
    speed: createSpeedControl("Controls wipe reveal speed."),
    timing: {
      label: "Wipe Length",
      hint: "Adjusts the reveal window length.",
      min: 0.6,
      max: 1.9,
      step: 0.05,
      defaultValue: 1,
    },
  },
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

const roundToStep = (value: number, step: number): number =>
  Number((Math.round(value / step) * step).toFixed(2));

const getDefaultControlValue = (presetId: PresetId, controlKey: PresetControlKey): number =>
  PRESET_CONTROL_DEFINITIONS[presetId][controlKey].defaultValue;

export const sanitizePresetControlValue = (
  presetId: PresetId,
  controlKey: PresetControlKey,
  inputValue: number | string,
  fallbackValue?: number,
): number => {
  const config = PRESET_CONTROL_DEFINITIONS[presetId][controlKey];
  const numericValue = Number(inputValue);
  const rawValue = Number.isFinite(numericValue)
    ? numericValue
    : fallbackValue ?? getDefaultControlValue(presetId, controlKey);

  return roundToStep(clamp(rawValue, config.min, config.max), config.step);
};

export const createDefaultPresetControls = (): PresetControlsById =>
  PRESET_IDS.reduce((accumulator, presetId) => {
    accumulator[presetId] = {
      speed: PRESET_CONTROL_DEFINITIONS[presetId].speed.defaultValue,
      timing: PRESET_CONTROL_DEFINITIONS[presetId].timing.defaultValue,
    };
    return accumulator;
  }, {} as PresetControlsById);
