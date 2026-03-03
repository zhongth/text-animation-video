"use client";

import { useEffect, useMemo, useReducer, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { AnimationControls } from "@/components/studio/AnimationControls";
import { ColorControls } from "@/components/studio/ColorControls";
import { CanvasActions } from "@/components/studio/CanvasActions";
import { ChatInput } from "@/components/studio/ChatInput";
import { HeroCanvas } from "@/components/studio/HeroCanvas";
import { PresetRail } from "@/components/studio/PresetRail";
import { getContrastRatio, isLowContrast } from "@/lib/accessibility/contrast";
import { PRESET_REGISTRY } from "@/lib/animation/preset-registry";
import {
  createDefaultStudioState,
  getPresetControls,
  studioReducer,
} from "@/lib/state/studio-state";
import {
  parseStudioStateFromSearch,
  serializeStudioStateToSearch,
} from "@/lib/state/url-sync";

const URL_SYNC_DEBOUNCE_MS = 200;

interface StudioShellProps {
  initialSearch?: string;
}

const initializeStudioState = (initialSearch: string) => {
  const baseState = createDefaultStudioState();
  const parsedState = parseStudioStateFromSearch(initialSearch);

  if (Object.keys(parsedState).length === 0) {
    return baseState;
  }

  return studioReducer(baseState, { type: "hydrate", payload: parsedState });
};

const parseFilenameFromContentDisposition = (
  contentDisposition: string | null,
): string | null => {
  if (!contentDisposition) {
    return null;
  }

  const encodedMatch = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (encodedMatch?.[1]) {
    return decodeURIComponent(encodedMatch[1]);
  }

  const basicMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
  return basicMatch?.[1] ?? null;
};

export const StudioShell = ({ initialSearch = "" }: StudioShellProps) => {
  const router = useRouter();
  const pathname = usePathname();

  const [state, dispatch] = useReducer(studioReducer, initialSearch, initializeStudioState);
  const [previewSession, setPreviewSession] = useState(0);
  const [isDownloadingVideo, setIsDownloadingVideo] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const activeControls = getPresetControls(state);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const nextSearch = serializeStudioStateToSearch({
        text: state.text,
        presetId: state.presetId,
        bgColor: state.bgColor,
        textColor: state.textColor,
        speed: activeControls.speed,
        timing: activeControls.timing,
      });

      const currentSearch = window.location.search.replace(/^\?/, "");
      if (nextSearch === currentSearch) {
        return;
      }

      const nextUrl = `${pathname}?${nextSearch}`;
      router.replace(nextUrl);
    }, URL_SYNC_DEBOUNCE_MS);

    return () => window.clearTimeout(timeoutId);
  }, [
    activeControls.speed,
    activeControls.timing,
    pathname,
    router,
    state.bgColor,
    state.presetId,
    state.text,
    state.textColor,
  ]);

  const contrastRatio = useMemo(
    () => getContrastRatio(state.textColor, state.bgColor),
    [state.bgColor, state.textColor],
  );

  const lowContrast = useMemo(
    () => isLowContrast(state.textColor, state.bgColor),
    [state.bgColor, state.textColor],
  );

  const handlePreviewStart = () => {
    dispatch({ type: "start_preview" });
    setPreviewSession((current) => current + 1);
  };

  const handleDownloadVideo = async () => {
    if (isDownloadingVideo) {
      return;
    }

    setDownloadError(null);
    setIsDownloadingVideo(true);

    try {
      const response = await fetch("/api/render-video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: state.text,
          presetId: state.presetId,
          bgColor: state.bgColor,
          textColor: state.textColor,
          speed: activeControls.speed,
          timing: activeControls.timing,
        }),
      });

      if (!response.ok) {
        const errorPayload = (await response.json().catch(() => null)) as
          | { message?: string }
          | null;

        throw new Error(
          errorPayload?.message ??
            "Failed to render video. Check the server logs and try again.",
        );
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download =
        parseFilenameFromContentDisposition(response.headers.get("content-disposition")) ??
        "text-animation.mp4";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setDownloadError(
        error instanceof Error
          ? error.message
          : "Failed to render video. Check the server logs and try again.",
      );
    } finally {
      setIsDownloadingVideo(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,#f8fafc_0%,#ffffff_45%,#f1f5f9_100%)] px-4 py-8 text-neutral-900 md:px-8 md:py-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5">
        <header className="space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-950 md:text-3xl">
            Text Animation Studio
          </h1>
          <p className="text-sm text-neutral-600 md:text-base">
            Type a short line, pick a motion style, and preview the final sequence instantly.
          </p>
        </header>

        <section className="relative mx-auto w-full max-w-5xl">
          <HeroCanvas
            bgColor={state.bgColor}
            mode={state.mode}
            presetId={state.presetId}
            previewSession={previewSession}
            runId={state.runId}
            text={state.text}
            textColor={state.textColor}
            speed={activeControls.speed}
            timing={activeControls.timing}
            onReplayEffect={() => dispatch({ type: "replay_effect" })}
            onPreviewEnded={() => dispatch({ type: "end_preview" })}
          />
          <div className="absolute bottom-3 left-3 z-20">
            <ColorControls
              bgColor={state.bgColor}
              contrastRatio={contrastRatio}
              isLowContrast={lowContrast}
              textColor={state.textColor}
              onBackgroundChange={(value) =>
                dispatch({ type: "set_background", payload: value })
              }
              onTextColorChange={(value) =>
                dispatch({ type: "set_text_color", payload: value })
              }
            />
          </div>
          <div className="absolute left-full top-2 ml-3">
            <CanvasActions
              mode={state.mode}
              isDownloading={isDownloadingVideo}
              onDownload={handleDownloadVideo}
              onPreview={handlePreviewStart}
            />
          </div>
        </section>
        {downloadError ? (
          <p className="mx-auto mt-2 text-sm text-rose-600" role="alert">
            {downloadError}
          </p>
        ) : null}

        <section className="mx-auto w-full max-w-5xl rounded-[26px] border border-neutral-200 bg-white/90 p-3 shadow-[0_10px_30px_rgba(15,23,42,0.1)] backdrop-blur-sm md:p-4">
          <PresetRail
            activePresetId={state.presetId}
            presets={PRESET_REGISTRY}
            onSelect={(presetId) => dispatch({ type: "set_preset", payload: presetId })}
          />
          <div className="mt-3">
            <AnimationControls
              presetId={state.presetId}
              speed={activeControls.speed}
              timing={activeControls.timing}
              onSpeedChange={(value) =>
                dispatch({
                  type: "set_preset_control",
                  payload: { control: "speed", value },
                })
              }
              onTimingChange={(value) =>
                dispatch({
                  type: "set_preset_control",
                  payload: { control: "timing", value },
                })
              }
            />
          </div>
        </section>

        <section className="mx-auto w-full max-w-3xl">
          <ChatInput
            value={state.text}
            onChange={(value) => dispatch({ type: "set_text", payload: value })}
          />
        </section>
      </div>
    </main>
  );
};
