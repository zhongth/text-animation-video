import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

import { sanitizePresetControlValue } from "@/lib/animation/preset-controls";
import {
  DEFAULT_STUDIO_STATE,
  clampText,
  sanitizeHexColor,
  sanitizePresetId,
} from "@/lib/state/studio-state";
import type { TextAnimationCompositionProps } from "@/remotion/Composition";
import { REMOTION_COMPOSITION_ID } from "@/remotion/constants";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RenderVideoRequestBody {
  text?: string;
  presetId?: string;
  bgColor?: string;
  textColor?: string;
  speed?: number;
  timing?: number;
}

let bundleLocationPromise: Promise<string> | null = null;

const getBundleLocation = (): Promise<string> => {
  if (!bundleLocationPromise) {
    bundleLocationPromise = bundle({
      entryPoint: path.join(process.cwd(), "remotion", "Root.tsx"),
      onProgress: () => undefined,
      webpackOverride: (config) => {
        return {
          ...config,
          resolve: {
            ...config.resolve,
            alias: {
              ...(config.resolve?.alias ?? {}),
              "@": process.cwd(),
            },
          },
        };
      },
    }).catch((error) => {
      bundleLocationPromise = null;
      throw error;
    });
  }

  return bundleLocationPromise;
};

const toRenderInputProps = (
  requestBody: RenderVideoRequestBody,
): TextAnimationCompositionProps => {
  const presetId = sanitizePresetId(requestBody.presetId ?? DEFAULT_STUDIO_STATE.presetId);

  return {
    text: clampText(requestBody.text ?? DEFAULT_STUDIO_STATE.text),
    presetId,
    bgColor: sanitizeHexColor(requestBody.bgColor ?? DEFAULT_STUDIO_STATE.bgColor, "#ffffff"),
    textColor: sanitizeHexColor(requestBody.textColor ?? DEFAULT_STUDIO_STATE.textColor, "#1e1e1e"),
    speed: sanitizePresetControlValue(
      presetId,
      "speed",
      requestBody.speed ?? 1,
      DEFAULT_STUDIO_STATE.controlsByPreset[presetId].speed,
    ),
    timing: sanitizePresetControlValue(
      presetId,
      "timing",
      requestBody.timing ?? 1,
      DEFAULT_STUDIO_STATE.controlsByPreset[presetId].timing,
    ),
  };
};

const sanitizeFileNameChunk = (value: string): string => {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const getDownloadFilename = (text: string): string => {
  const slug = sanitizeFileNameChunk(text.slice(0, 24));
  return slug ? `text-animation-${slug}.mp4` : "text-animation.mp4";
};

const parseRequestBody = (input: unknown): RenderVideoRequestBody => {
  if (!input || typeof input !== "object") {
    return {};
  }

  const body = input as Record<string, unknown>;

  return {
    text: typeof body.text === "string" ? body.text : undefined,
    presetId: typeof body.presetId === "string" ? body.presetId : undefined,
    bgColor: typeof body.bgColor === "string" ? body.bgColor : undefined,
    textColor: typeof body.textColor === "string" ? body.textColor : undefined,
    speed: typeof body.speed === "number" ? body.speed : undefined,
    timing: typeof body.timing === "number" ? body.timing : undefined,
  };
};

export async function POST(request: Request) {
  let tempVideoPath: string | null = null;

  try {
    const payload = parseRequestBody(await request.json());
    const inputProps = toRenderInputProps(payload);
    const remotionInputProps = inputProps as unknown as Record<string, unknown>;
    const serveUrl = await getBundleLocation();

    const composition = await selectComposition({
      id: REMOTION_COMPOSITION_ID,
      inputProps: remotionInputProps,
      serveUrl,
    });

    tempVideoPath = path.join(os.tmpdir(), `text-animation-${randomUUID()}.mp4`);

    await renderMedia({
      codec: "h264",
      composition,
      inputProps: remotionInputProps,
      outputLocation: tempVideoPath,
      serveUrl,
    });

    const fileBuffer = await fs.readFile(tempVideoPath);
    const filename = getDownloadFilename(inputProps.text);

    return new Response(fileBuffer, {
      headers: {
        "cache-control": "no-store",
        "content-disposition": `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
        "content-length": String(fileBuffer.byteLength),
        "content-type": "video/mp4",
      },
      status: 200,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to render video.";

    return NextResponse.json(
      {
        error: "VIDEO_RENDER_FAILED",
        message,
      },
      { status: 500 },
    );
  } finally {
    if (tempVideoPath) {
      await fs.unlink(tempVideoPath).catch(() => undefined);
    }
  }
}
