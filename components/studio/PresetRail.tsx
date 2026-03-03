"use client";

import type {
  CSSProperties,
} from "react";
import { useRef, useState } from "react";

import type { PresetDefinition, PresetId } from "@/lib/animation/preset-types";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

interface PresetRailProps {
  presets: PresetDefinition[];
  activePresetId: PresetId;
  onSelect: (presetId: PresetId) => void;
}

interface PresetCardProps {
  preset: PresetDefinition;
  isActive: boolean;
  onSelect: (presetId: PresetId) => void;
}

const CARD_BG_COLOR = "#ffffff";
const CARD_TEXT_COLOR = "#000000";
const CARD_PREVIEW_SPEED = 1;
const CARD_PREVIEW_TIMING = 1;
const CARD_PREVIEW_FONT_SIZE = "14px";

const cardPreviewFontStyle: CSSProperties = {
  "--live-preview-font-size": CARD_PREVIEW_FONT_SIZE,
};

const PresetCard = ({ preset, isActive, onSelect }: PresetCardProps) => {
  const [isHoverPreviewVisible, setIsHoverPreviewVisible] = useState(false);
  const [previewRunId, setPreviewRunId] = useState(0);
  const isPreviewActiveRef = useRef(false);

  const startHoverPreview = () => {
    if (isPreviewActiveRef.current) {
      return;
    }

    isPreviewActiveRef.current = true;
    setIsHoverPreviewVisible(true);
    setPreviewRunId((current) => current + 1);
  };

  const endHoverPreview = () => {
    isPreviewActiveRef.current = false;
    setIsHoverPreviewVisible(false);
  };

  return (
    <button
      aria-label={preset.label}
      aria-pressed={isActive}
      className={`relative h-[5.5rem] w-44 shrink-0 snap-start overflow-hidden rounded-2xl border px-4 py-3 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/25 cursor-pointer ${
        isActive
          ? "border-black bg-white shadow-[0_10px_20px_rgba(15,23,42,0.08)]"
          : "border-neutral-300 bg-white hover:border-neutral-500"
      }`}
      data-preset-id={preset.id}
      type="button"
      onBlur={endHoverPreview}
      onClick={() => onSelect(preset.id)}
      onFocus={startHoverPreview}
      onMouseEnter={startHoverPreview}
      onMouseLeave={endHoverPreview}
    >
      <div className="relative h-full w-full overflow-hidden">
        <div
          className={`absolute inset-0 z-10 grid place-items-center transition-opacity duration-150 ${
            isHoverPreviewVisible ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          {isHoverPreviewVisible ? (
            <div
              key={`${preset.id}-hover-preview-${previewRunId}`}
              className="pointer-events-none grid h-full w-full place-items-center px-1 text-center"
              style={cardPreviewFontStyle}
            >
              {preset.renderLive({
                text: preset.label,
                textColor: CARD_TEXT_COLOR,
                bgColor: CARD_BG_COLOR,
                speed: CARD_PREVIEW_SPEED,
                timing: CARD_PREVIEW_TIMING,
                playOnce: true,
              })}
            </div>
          ) : null}
        </div>
        <div
          className={`relative z-0 grid h-full w-full place-items-center text-sm font-semibold tracking-tight text-black transition-opacity duration-150 ${
            isHoverPreviewVisible ? "opacity-0" : "opacity-100"
          }`}
        >
          <span className="max-w-full truncate">{preset.label}</span>
        </div>
      </div>
    </button>
  );
};

export const PresetRail = ({ presets, activePresetId, onSelect }: PresetRailProps) => {
  return (
    <ScrollArea
      className="w-full pb-1"
      viewportClassName="touch-pan-y"
    >
      <div className="flex min-w-max snap-x snap-mandatory gap-3 pr-4 pb-4">
        {presets.map((preset) => {
          const isActive = preset.id === activePresetId;

          return (
            <PresetCard
              key={preset.id}
              isActive={isActive}
              preset={preset}
              onSelect={onSelect}
            />
          );
        })}
      </div>
      <ScrollBar className="mt-1" orientation="horizontal" />
    </ScrollArea>
  );
};
