"use client";

import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

import type { PresetId } from "@/lib/animation/preset-types";
import { getPresetById } from "@/lib/animation/preset-registry";

export interface TextAnimationCompositionProps {
  text: string;
  presetId: PresetId;
  bgColor: string;
  textColor: string;
  speed: number;
  timing: number;
}

export const TextAnimationComposition = ({
  text,
  presetId,
  bgColor,
  textColor,
  speed,
  timing,
}: TextAnimationCompositionProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const preset = getPresetById(presetId);

  return (
    <AbsoluteFill
      style={{
        background: bgColor,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {preset.renderRemotion({
        text,
        textColor,
        bgColor,
        speed,
        timing,
        frame,
        fps,
        totalFrames: durationInFrames,
      })}
    </AbsoluteFill>
  );
};
