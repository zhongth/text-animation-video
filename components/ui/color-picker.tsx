"use client";

import {
  type ChangeEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";

const HEX_COLOR = /^#?[0-9a-fA-F]{6}$/;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

const hslToHex = (h: number, s: number, l: number): string => {
  const normalizedL = l / 100;
  const a = (s * Math.min(normalizedL, 1 - normalizedL)) / 100;

  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = normalizedL - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };

  return `#${f(0)}${f(8)}${f(4)}`;
};

const hsvToHex = (h: number, s: number, v: number): string => {
  const normalizedS = clamp(s, 0, 100) / 100;
  const normalizedV = clamp(v, 0, 100) / 100;
  const c = normalizedV * normalizedS;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = normalizedV - c;

  let r = 0;
  let g = 0;
  let b = 0;

  if (h >= 0 && h < 60) {
    r = c;
    g = x;
  } else if (h >= 60 && h < 120) {
    r = x;
    g = c;
  } else if (h >= 120 && h < 180) {
    g = c;
    b = x;
  } else if (h >= 180 && h < 240) {
    g = x;
    b = c;
  } else if (h >= 240 && h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  const toHex = (channel: number) =>
    Math.round((channel + m) * 255)
      .toString(16)
      .padStart(2, "0");

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

const hexToHsv = (hex: string): [number, number, number] => {
  const normalized = hex.replace("#", "").toLowerCase();
  if (!HEX_COLOR.test(normalized)) {
    return [0, 0, 100];
  }

  const r = Number.parseInt(normalized.slice(0, 2), 16) / 255;
  const g = Number.parseInt(normalized.slice(2, 4), 16) / 255;
  const b = Number.parseInt(normalized.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let h = 0;
  if (delta !== 0) {
    if (max === r) {
      h = ((g - b) / delta + (g < b ? 6 : 0)) * 60;
    } else if (max === g) {
      h = ((b - r) / delta + 2) * 60;
    } else {
      h = ((r - g) / delta + 4) * 60;
    }
  }

  const s = max === 0 ? 0 : delta / max;
  const v = max;

  return [Math.round(h), Math.round(s * 100), Math.round(v * 100)];
};

const parseHsl = (value: string): [number, number, number] | null => {
  const match = value
    .trim()
    .match(/hsl\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*\)/i);

  if (!match) {
    return null;
  }

  const h = clamp(Number.parseFloat(match[1] ?? "0"), 0, 360);
  const s = clamp(Number.parseFloat(match[2] ?? "0"), 0, 100);
  const l = clamp(Number.parseFloat(match[3] ?? "0"), 0, 100);

  return [h, s, l];
};

const normalizeHex = (value: string): string | null => {
  if (!HEX_COLOR.test(value)) {
    return null;
  }

  return `#${value.replace("#", "").toLowerCase()}`;
};

const DEFAULT_PRESETS = [
  "#ff3b30",
  "#ff9500",
  "#ffcc00",
  "#4cd964",
  "#5ac8fa",
  "#007aff",
  "#5856d6",
  "#ff2d55",
  "#8e8e93",
  "#efeff4",
  "#e5e5ea",
  "#d1d1d6",
];

interface ColorPickerProps {
  backgroundColor: string;
  textColor: string;
  contrastRatio: number | null;
  isLowContrast: boolean;
  onBackgroundChange: (color: string) => void;
  onTextColorChange: (color: string) => void;
  presets?: string[];
}

export const ColorPicker = ({
  backgroundColor,
  textColor,
  contrastRatio,
  isLowContrast,
  onBackgroundChange,
  onTextColorChange,
  presets = DEFAULT_PRESETS,
}: ColorPickerProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTarget, setActiveTarget] = useState<"background" | "text">("background");
  const [draftBackgroundInput, setDraftBackgroundInput] = useState<string | null>(null);
  const [draftTextInput, setDraftTextInput] = useState<string | null>(null);

  const normalizedBackgroundHex = useMemo(() => {
    const colorAsHex = normalizeHex(backgroundColor);
    if (colorAsHex) {
      return colorAsHex;
    }

    const parsedHsl = parseHsl(backgroundColor);
    if (parsedHsl) {
      return hslToHex(parsedHsl[0], parsedHsl[1], parsedHsl[2]);
    }

    return "#ffffff";
  }, [backgroundColor]);

  const normalizedTextHex = useMemo(() => {
    const colorAsHex = normalizeHex(textColor);
    if (colorAsHex) {
      return colorAsHex;
    }

    const parsedHsl = parseHsl(textColor);
    if (parsedHsl) {
      return hslToHex(parsedHsl[0], parsedHsl[1], parsedHsl[2]);
    }

    return "#1e1e1e";
  }, [textColor]);

  const backgroundInput = draftBackgroundInput ?? normalizedBackgroundHex;
  const textInput = draftTextInput ?? normalizedTextHex;
  const activeInput = activeTarget === "background" ? backgroundInput : textInput;
  const currentHsv = useMemo(() => hexToHsv(activeInput), [activeInput]);

  useEffect(() => {
    const handleOutsideClick = (event: globalThis.MouseEvent) => {
      if (!rootRef.current) {
        return;
      }

      if (!rootRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setDraftBackgroundInput(null);
        setDraftTextInput(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const hueBackground = useMemo(
    () =>
      "linear-gradient(to right, hsl(0, 100%, 50%), hsl(60, 100%, 50%), hsl(120, 100%, 50%), hsl(180, 100%, 50%), hsl(240, 100%, 50%), hsl(300, 100%, 50%), hsl(360, 100%, 50%))",
    [],
  );

  const emitHex = (nextHsv: [number, number, number]) => {
    const hex = hsvToHex(nextHsv[0], nextHsv[1], nextHsv[2]);
    if (activeTarget === "background") {
      setDraftBackgroundInput(hex);
      onBackgroundChange(hex);
      return;
    }

    setDraftTextInput(hex);
    onTextColorChange(hex);
  };

  const handleHueChange = (nextHue: number) => {
    const nextHsv: [number, number, number] = [nextHue, currentHsv[1], currentHsv[2]];
    emitHex(nextHsv);
  };

  const handleSatValueChange = (
    event: ReactMouseEvent<HTMLDivElement> | ReactPointerEvent<HTMLDivElement>,
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = clamp(event.clientX - rect.left, 0, rect.width);
    const y = clamp(event.clientY - rect.top, 0, rect.height);

    const saturation = Math.round((x / rect.width) * 100);
    const value = Math.round(100 - (y / rect.height) * 100);

    emitHex([currentHsv[0], saturation, value]);
  };

  const handleInputChange = (
    target: "background" | "text",
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const rawValue = event.target.value;
    if (target === "background") {
      setDraftBackgroundInput(rawValue);
    } else {
      setDraftTextInput(rawValue);
    }

    const normalizedInputHex = normalizeHex(rawValue);
    if (normalizedInputHex) {
      if (target === "background") {
        setDraftBackgroundInput(normalizedInputHex);
        onBackgroundChange(normalizedInputHex);
      } else {
        setDraftTextInput(normalizedInputHex);
        onTextColorChange(normalizedInputHex);
      }
      return;
    }

    const parsedHsl = parseHsl(rawValue);
    if (parsedHsl) {
      const hex = hslToHex(parsedHsl[0], parsedHsl[1], parsedHsl[2]);
      if (target === "background") {
        setDraftBackgroundInput(hex);
        onBackgroundChange(hex);
      } else {
        setDraftTextInput(hex);
        onTextColorChange(hex);
      }
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label="Color settings"
        className="group relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-neutral-300 transition hover:border-neutral-400"
        type="button"
        onClick={() =>
          setIsOpen((current) => {
            if (current) {
              setDraftBackgroundInput(null);
              setDraftTextInput(null);
            }
            return !current;
          })
        }
      >
        <span
          className="absolute inset-1 rounded-full"
          style={{ backgroundColor: backgroundInput }}
        />
        <span
          className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            backgroundColor: textInput,
            boxShadow: `0 0 0 2px ${backgroundInput}`,
          }}
        />
      </button>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="absolute bottom-full left-0 z-20 mb-2 w-[340px] rounded-2xl border border-neutral-200 bg-white p-3 shadow-xl"
            exit={{ opacity: 0, scale: 0.98, y: -4 }}
            initial={{ opacity: 0, scale: 0.98, y: -4 }}
            transition={{ duration: 0.16 }}
          >
            <div className="mb-3 space-y-2">
              <div
                className={`w-full cursor-pointer rounded-xl border px-3 py-2 text-left transition ${
                  activeTarget === "background"
                    ? "border-neutral-900 bg-neutral-100"
                    : "border-neutral-200 bg-white hover:bg-neutral-50"
                }`}
                onClick={() => setActiveTarget("background")}
              >
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-600">
                    Background
                  </span>
                  <span
                    className="h-4 w-4 rounded-full border border-neutral-300"
                    style={{ backgroundColor: backgroundInput }}
                  />
                </div>
                <input
                  aria-label="Background color"
                  className="w-full rounded-md border border-neutral-200 px-2 py-1 font-mono text-xs text-neutral-700 focus:border-neutral-400 focus:outline-none"
                  type="text"
                  value={backgroundInput.toUpperCase()}
                  onChange={(event) => handleInputChange("background", event)}
                  onFocus={() => setActiveTarget("background")}
                />
              </div>

              <div
                className={`w-full cursor-pointer rounded-xl border px-3 py-2 text-left transition ${
                  activeTarget === "text"
                    ? "border-neutral-900 bg-neutral-100"
                    : "border-neutral-200 bg-white hover:bg-neutral-50"
                }`}
                onClick={() => setActiveTarget("text")}
              >
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-600">
                    Text
                  </span>
                  <span
                    className="h-4 w-4 rounded-full border border-neutral-300"
                    style={{ backgroundColor: textInput }}
                  />
                </div>
                <input
                  aria-label="Text color"
                  className="w-full rounded-md border border-neutral-200 px-2 py-1 font-mono text-xs text-neutral-700 focus:border-neutral-400 focus:outline-none"
                  type="text"
                  value={textInput.toUpperCase()}
                  onChange={(event) => handleInputChange("text", event)}
                  onFocus={() => setActiveTarget("text")}
                />
              </div>
            </div>

            <div
              className="relative h-40 w-full cursor-crosshair overflow-hidden rounded-lg"
              style={{
                background: `linear-gradient(to top, rgba(0,0,0,1), transparent), linear-gradient(to right, rgba(255,255,255,1), rgba(255,0,0,0)), hsl(${currentHsv[0]}, 100%, 50%)`,
              }}
              onMouseDown={handleSatValueChange}
              onMouseMove={(event) => {
                if ((event.buttons & 1) === 1) {
                  handleSatValueChange(event);
                }
              }}
              onPointerDown={handleSatValueChange}
              onPointerMove={(event) => {
                if ((event.buttons & 1) === 1) {
                  handleSatValueChange(event);
                }
              }}
            >
              <motion.div
                className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
                style={{
                  left: `${currentHsv[1]}%`,
                  top: `${100 - currentHsv[2]}%`,
                  backgroundColor: hsvToHex(currentHsv[0], currentHsv[1], currentHsv[2]),
                }}
                transition={{ duration: 0.08 }}
              />
            </div>

            <input
              aria-label={`${activeTarget} hue`}
              className="mt-3 h-3 w-full cursor-pointer appearance-none rounded-full"
              max={360}
              min={0}
              style={{ background: hueBackground }}
              type="range"
              value={currentHsv[0]}
              onChange={(event) => handleHueChange(Number(event.target.value))}
            />

            <div className="mt-3 grid grid-cols-6 gap-2">
              {presets.map((preset) => {
                const presetHex = normalizeHex(preset) ?? "#000000";
                const isActive = presetHex === normalizeHex(activeInput);

                return (
                  <button
                    key={presetHex}
                    aria-label={`${activeTarget} preset ${presetHex}`}
                    className="relative h-8 w-8 rounded-full border border-neutral-200"
                    style={{ backgroundColor: presetHex }}
                    type="button"
                    onClick={() => {
                      if (activeTarget === "background") {
                        setDraftBackgroundInput(presetHex);
                        onBackgroundChange(presetHex);
                        return;
                      }

                      setDraftTextInput(presetHex);
                      onTextColorChange(presetHex);
                    }}
                  >
                    {isActive ? (
                      <span className="absolute inset-0 grid place-items-center text-xs text-white">
                        ✓
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div
              className={`mt-3 rounded-lg border px-3 py-2 text-xs ${
                isLowContrast
                  ? "border-amber-300/70 bg-amber-50 text-amber-700"
                  : "border-neutral-200 bg-neutral-50 text-neutral-700"
              }`}
            >
              <div>
                Contrast ratio: {contrastRatio === null ? "-" : contrastRatio.toFixed(2)}
              </div>
              {isLowContrast ? (
                <div className="mt-1">Low readability warning. Try stronger contrast.</div>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
};
