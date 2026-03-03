"use client";

import type { PresetId } from "@/lib/animation/preset-types";
import { PRESET_CONTROL_DEFINITIONS } from "@/lib/animation/preset-controls";

interface AnimationControlsProps {
  presetId: PresetId;
  speed: number;
  timing: number;
  onSpeedChange: (value: number) => void;
  onTimingChange: (value: number) => void;
}

const formatMultiplier = (value: number): string => `${value.toFixed(2)}x`;

export const AnimationControls = ({
  presetId,
  speed,
  timing,
  onSpeedChange,
  onTimingChange,
}: AnimationControlsProps) => {
  const config = PRESET_CONTROL_DEFINITIONS[presetId];

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white px-4 py-3">
      <div className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-neutral-500">
        Timing &amp; Speed
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="space-y-1.5">
          <div className="flex items-center justify-between text-sm font-semibold text-neutral-900">
            <span>{config.speed.label}</span>
            <span className="font-mono text-xs text-neutral-600">{formatMultiplier(speed)}</span>
          </div>
          <input
            aria-label={`${config.speed.label} control`}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-neutral-200 accent-black"
            max={config.speed.max}
            min={config.speed.min}
            step={config.speed.step}
            type="range"
            value={speed}
            onChange={(event) => onSpeedChange(Number(event.target.value))}
          />
          <div className="text-xs text-neutral-600">{config.speed.hint}</div>
        </label>

        <label className="space-y-1.5">
          <div className="flex items-center justify-between text-sm font-semibold text-neutral-900">
            <span>{config.timing.label}</span>
            <span className="font-mono text-xs text-neutral-600">{formatMultiplier(timing)}</span>
          </div>
          <input
            aria-label={`${config.timing.label} control`}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-neutral-200 accent-black"
            max={config.timing.max}
            min={config.timing.min}
            step={config.timing.step}
            type="range"
            value={timing}
            onChange={(event) => onTimingChange(Number(event.target.value))}
          />
          <div className="text-xs text-neutral-600">{config.timing.hint}</div>
        </label>
      </div>
    </div>
  );
};
