"use client";

import type { PresetDefinition, PresetId } from "@/lib/animation/preset-types";

interface PresetRailProps {
  presets: PresetDefinition[];
  activePresetId: PresetId;
  onSelect: (presetId: PresetId) => void;
}

export const PresetRail = ({ presets, activePresetId, onSelect }: PresetRailProps) => {
  return (
    <div className="no-scrollbar w-full overflow-x-auto pb-2">
      <div className="flex min-w-max gap-3 pr-2">
        {presets.map((preset) => {
          const isActive = preset.id === activePresetId;

          return (
            <button
              key={preset.id}
              aria-pressed={isActive}
              className={`min-h-20 min-w-44 rounded-2xl border px-4 py-3 text-left transition duration-200 ${
                isActive
                  ? "border-sky-300 bg-sky-50 shadow-[0_10px_25px_rgba(14,165,233,0.2)]"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
              }`}
              data-preset-id={preset.id}
              type="button"
              onClick={() => onSelect(preset.id)}
            >
              <div className="text-sm font-semibold text-slate-900">{preset.label}</div>
              <div className="mt-1 max-h-8 overflow-hidden text-xs text-slate-600">
                {preset.description}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
