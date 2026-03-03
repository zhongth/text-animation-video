"use client";

import { Download, LoaderCircle, Play, RotateCcw } from "lucide-react";

import type { StudioMode } from "@/lib/state/studio-state";

interface CanvasActionsProps {
  mode: StudioMode;
  onPreview: () => void;
  onDownload: () => void;
  isDownloading?: boolean;
}

const iconButtonClass =
  "inline-flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-300 bg-white text-neutral-700 transition hover:border-neutral-400 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-60";

export const CanvasActions = ({
  mode,
  onPreview,
  onDownload,
  isDownloading = false,
}: CanvasActionsProps) => {
  const isPlaying = mode === "preview_playing";
  const PreviewIcon = isPlaying ? LoaderCircle : mode === "preview_ended" ? RotateCcw : Play;
  const previewLabel = isPlaying
    ? "Preview playing"
    : mode === "preview_ended"
      ? "Replay animation"
      : "Preview animation";
  const DownloadIcon = isDownloading ? LoaderCircle : Download;

  return (
    <div className="flex flex-col items-center gap-2" role="group" aria-label="Canvas actions">
      <button
        aria-label={previewLabel}
        className={iconButtonClass}
        disabled={isPlaying}
        type="button"
        onClick={onPreview}
      >
        <PreviewIcon className={`h-5 w-5 ${isPlaying ? "animate-spin" : ""}`} strokeWidth={2.1} />
      </button>
      <button
        aria-label={isDownloading ? "Downloading video" : "Download video"}
        className={iconButtonClass}
        disabled={isDownloading}
        type="button"
        onClick={onDownload}
      >
        <DownloadIcon
          className={`h-5 w-5 ${isDownloading ? "animate-spin" : ""}`}
          strokeWidth={2.1}
        />
      </button>
    </div>
  );
};
