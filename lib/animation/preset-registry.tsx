import { renderLivePreset } from "@/components/animation/live/presets";
import { renderRemotionPreset } from "@/components/animation/remotion/presets";
import { LIVE_PREVIEW_DURATION_MS } from "@/lib/animation/timeline";
import {
  PRESET_IDS,
  type PresetDefinition,
  type PresetId,
  type RemotionRenderProps,
  type RenderProps,
} from "@/lib/animation/preset-types";

const PRESET_DETAILS: Record<
  PresetId,
  {
    label: string;
    description: string;
  }
> = {
  "fade-up": {
    label: "Fade Up",
    description: "Classic rise and settle for bold headlines.",
  },
  "stagger-letters": {
    label: "Stagger Letters",
    description: "Character-by-character entrance with cinematic cadence.",
  },
  "elastic-rtl": {
    label: "Elastic RTL",
    description: "Right-to-left letter entry with springy settle.",
  },
  "fade-through": {
    label: "Fade Through",
    description: "Layered fade-through transition with smooth handoff.",
  },
  "blur-reveal": {
    label: "Blur Reveal",
    description: "Soft focus sharpens into crisp text.",
  },
  "gradient-sweep": {
    label: "Gradient Sweep",
    description: "Luminous gradient pass across the phrase.",
  },
  "highlight-sweep": {
    label: "Highlight Sweep",
    description: "Monochrome highlight glides across the headline.",
  },
  "encrypted-decode": {
    label: "Encrypted Decode",
    description: "Ciphered glyphs collapse into real copy.",
  },
  "split-rise": {
    label: "Split Rise",
    description: "Word-level lift with subtle skew.",
  },
  "connected-morph": {
    label: "Connected Morph",
    description: "Compressed text expands and settles into final form.",
  },
  "flip-in": {
    label: "Flip In",
    description: "3D card flip for each character.",
  },
  "scale-pop": {
    label: "Scale Pop",
    description: "Snappy bloom and settle.",
  },
  "wipe-reveal": {
    label: "Wipe Reveal",
    description: "Directional mask reveal for clean motion.",
  },
};

export const PRESET_REGISTRY: PresetDefinition[] = PRESET_IDS.map((id) => {
  const details = PRESET_DETAILS[id];

  return {
    id,
    label: details.label,
    description: details.description,
    liveDurationMs: LIVE_PREVIEW_DURATION_MS,
    renderLive: (props: RenderProps) => renderLivePreset(id, props),
    renderRemotion: (props: RemotionRenderProps) => renderRemotionPreset(id, props),
  } satisfies PresetDefinition;
});

export const PRESET_REGISTRY_MAP = PRESET_REGISTRY.reduce(
  (accumulator, preset) => {
    accumulator[preset.id] = preset;
    return accumulator;
  },
  {} as Record<PresetId, PresetDefinition>,
);

export const getPresetById = (presetId: PresetId): PresetDefinition =>
  PRESET_REGISTRY_MAP[presetId] ?? PRESET_REGISTRY_MAP[PRESET_IDS[0]];
