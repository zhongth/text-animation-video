"use client";

import { useEffect, useRef } from "react";
import { Player } from "@remotion/player";
import type { CallbackListener, PlayerRef } from "@remotion/player";
import { RotateCw } from "lucide-react";

import type { PresetId } from "@/lib/animation/preset-types";
import {
  COMPOSITION_HEIGHT,
  COMPOSITION_WIDTH,
  PREVIEW_FPS,
  PREVIEW_TOTAL_FRAMES,
} from "@/lib/animation/timeline";
import type { StudioMode } from "@/lib/state/studio-state";
import { getPresetById } from "@/lib/animation/preset-registry";
import { TextAnimationComposition } from "@/remotion/Composition";

interface HeroCanvasProps {
  text: string;
  presetId: PresetId;
  bgColor: string;
  textColor: string;
  speed: number;
  timing: number;
  mode: StudioMode;
  runId: number;
  previewSession: number;
  onReplayEffect: () => void;
  onPreviewEnded: () => void;
}

export const HeroCanvas = ({
  text,
  presetId,
  bgColor,
  textColor,
  speed,
  timing,
  mode,
  runId,
  previewSession,
  onReplayEffect,
  onPreviewEnded,
}: HeroCanvasProps) => {
  const preset = getPresetById(presetId);
  const playerRef = useRef<PlayerRef>(null);

  useEffect(() => {
    const player = playerRef.current;
    if (mode === "edit" || !player) {
      return;
    }

    const handleEnded: CallbackListener<"ended"> = () => {
      onPreviewEnded();
    };

    player.addEventListener("ended", handleEnded);

    return () => {
      player.removeEventListener("ended", handleEnded);
    };
  }, [mode, onPreviewEnded, previewSession]);

  return (
    <div className="relative w-full">
      <div className="pointer-events-none absolute -inset-4 rounded-[38px] bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.15),transparent_66%)] blur-2xl" />
      <div className="relative overflow-hidden rounded-[30px] border border-neutral-200 bg-white shadow-[0_28px_65px_rgba(15,23,42,0.14),0_3px_24px_rgba(14,165,233,0.1)]">
        <div
          className="relative w-full"
          style={{
            aspectRatio: `${COMPOSITION_WIDTH}/${COMPOSITION_HEIGHT}`,
            backgroundColor: bgColor,
          }}
        >
          <div className="absolute inset-0 grid place-items-center px-[8%]">
            {mode === "edit" ? (
              <div
                key={`${presetId}-${runId}`}
                className="grid h-full w-full place-items-center"
                data-run-id={runId}
                data-testid="live-preview"
                style={{ backgroundColor: bgColor }}
              >
                {preset.renderLive({ text, textColor, bgColor, speed, timing })}
              </div>
            ) : (
              <div data-testid="player-preview" className="h-full w-full">
                <Player
                  key={`preview-${previewSession}`}
                  ref={playerRef}
                  autoPlay
                  component={TextAnimationComposition}
                  compositionHeight={COMPOSITION_HEIGHT}
                  compositionWidth={COMPOSITION_WIDTH}
                  controls
                  durationInFrames={PREVIEW_TOTAL_FRAMES}
                  fps={PREVIEW_FPS}
                  inputProps={{ text, presetId, bgColor, textColor, speed, timing }}
                  loop={false}
                  style={{ width: "100%", height: "100%" }}
                />
              </div>
            )}
          </div>
          <button
            aria-label="Replay effect"
            className="absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center text-neutral-500 transition-transform duration-500 hover:rotate-[360deg] hover:text-neutral-900"
            type="button"
            onClick={onReplayEffect}
          >
            <RotateCw className="h-5 w-5" strokeWidth={2.1} />
          </button>
        </div>
      </div>
    </div>
  );
};
