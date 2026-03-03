"use client";

import type { StudioMode } from "@/lib/state/studio-state";

interface PreviewControlsProps {
  mode: StudioMode;
  onPreview: () => void;
  onReplay: () => void;
  onBackToEdit: () => void;
}

const buttonClass =
  "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition duration-200";

export const PreviewControls = ({
  mode,
  onPreview,
  onReplay,
  onBackToEdit,
}: PreviewControlsProps) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {mode === "edit" ? (
        <button
          className={`${buttonClass} bg-neutral-900 text-white hover:bg-neutral-700`}
          type="button"
          onClick={onPreview}
        >
          Preview
        </button>
      ) : null}

      {mode === "preview_playing" ? (
        <button
          className={`${buttonClass} cursor-default bg-emerald-300/70 text-emerald-950`}
          disabled
          type="button"
        >
          Playing...
        </button>
      ) : null}

      {mode === "preview_ended" ? (
        <button
          className={`${buttonClass} bg-emerald-300 text-emerald-950 hover:bg-emerald-200`}
          type="button"
          onClick={onReplay}
        >
          Replay from start
        </button>
      ) : null}

      {mode !== "edit" ? (
        <button
          className={`${buttonClass} border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100`}
          type="button"
          onClick={onBackToEdit}
        >
          Back to edit
        </button>
      ) : null}
    </div>
  );
};
