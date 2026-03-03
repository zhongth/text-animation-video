import type { ReactNode } from "react";

export const PRESET_IDS = [
  "fade-up",
  "stagger-letters",
  "elastic-rtl",
  "fade-through",
  "blur-reveal",
  "gradient-sweep",
  "highlight-sweep",
  "encrypted-decode",
  "split-rise",
  "connected-morph",
  "flip-in",
  "scale-pop",
  "wipe-reveal",
] as const;

export type PresetId = (typeof PRESET_IDS)[number];

export interface RenderProps {
  text: string;
  textColor: string;
  bgColor: string;
  speed: number;
  timing: number;
  playOnce?: boolean;
}

export interface RemotionRenderProps extends RenderProps {
  frame: number;
  fps: number;
  totalFrames: number;
}

export interface PresetDefinition {
  id: PresetId;
  label: string;
  description: string;
  liveDurationMs: number;
  renderLive: (props: RenderProps) => ReactNode;
  renderRemotion: (props: RemotionRenderProps) => ReactNode;
}
