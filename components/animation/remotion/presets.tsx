import type { CSSProperties } from "react";
import { interpolate, spring } from "remotion";

import type { PresetId, RemotionRenderProps } from "@/lib/animation/preset-types";

const SYMBOLS = "!@#$%^&*()[]{}<>?/|+=-_";

const toGlyphs = (text: string): string[] =>
  Array.from(text.length === 0 ? " " : text).map((char) =>
    char === " " ? "\u00a0" : char,
  );

const baseStyle: CSSProperties = {
  display: "inline-flex",
  flexWrap: "wrap",
  justifyContent: "center",
  textAlign: "center",
  fontSize: "clamp(42px, 5vw, 112px)",
  fontWeight: 600,
  letterSpacing: "-0.02em",
  lineHeight: 1.05,
  maxWidth: "88%",
};
const gradientAccentPrimary = "#38bdf8";
const gradientAccentSecondary = "#f59e0b";
const MIN_SPEED = 0.5;
const MAX_SPEED = 2;
const MIN_TIMING = 0.5;
const MAX_TIMING = 2;

const settleSpring = (frame: number, fps: number, delay = 0): number =>
  spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 18, stiffness: 160, mass: 0.8 },
  });

const elasticSpring = (frame: number, fps: number, delay = 0): number =>
  spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.65 },
  });

const normalizeSpeed = (speed: number): number => Math.min(Math.max(speed, MIN_SPEED), MAX_SPEED);

const normalizeTiming = (timing: number): number =>
  Math.min(Math.max(timing, MIN_TIMING), MAX_TIMING);

const toPlayhead = (frame: number, speed: number): number => frame * normalizeSpeed(speed);

const FadeUpRemotion = ({ text, textColor, frame, fps, speed, timing }: RemotionRenderProps) => {
  const playhead = toPlayhead(frame, speed);
  const timingScale = normalizeTiming(timing);
  const progress = settleSpring(playhead, fps, Math.max(0, (timingScale - 1) * 8));

  return (
    <span
      style={{
        ...baseStyle,
        color: textColor,
        opacity: interpolate(progress, [0, 1], [0, 1]),
        transform: `translateY(${interpolate(progress, [0, 1], [36, 0])}px)`,
      }}
    >
      {text}
    </span>
  );
};

const StaggerLettersRemotion = ({
  text,
  textColor,
  frame,
  fps,
  speed,
  timing,
}: RemotionRenderProps) => {
  const glyphs = toGlyphs(text);
  const playhead = toPlayhead(frame, speed);
  const timingScale = normalizeTiming(timing);

  return (
    <span style={{ ...baseStyle, color: textColor }}>
      {glyphs.map((glyph, index) => {
        const progress = settleSpring(playhead, fps, index * 3 * timingScale);

        return (
          <span
            key={`${glyph}-${index}`}
            style={{
              display: "inline-block",
              opacity: progress,
              transform: `translateY(${interpolate(progress, [0, 1], [26, 0])}px) rotateX(${interpolate(
                progress,
                [0, 1],
                [-60, 0],
              )}deg)`,
            }}
          >
            {glyph}
          </span>
        );
      })}
    </span>
  );
};

const ElasticRtlRemotion = ({
  text,
  textColor,
  frame,
  fps,
  speed,
  timing,
}: RemotionRenderProps) => {
  const glyphs = toGlyphs(text);
  const playhead = toPlayhead(frame, speed);
  const timingScale = normalizeTiming(timing);

  return (
    <span style={{ ...baseStyle, color: textColor }}>
      {glyphs.map((glyph, index) => {
        const rtlIndex = glyphs.length - index - 1;
        const progress = elasticSpring(playhead, fps, rtlIndex * 3 * timingScale);

        return (
          <span
            key={`${glyph}-${index}`}
            style={{
              display: "inline-block",
              opacity: interpolate(progress, [0, 1], [0, 1], {
                extrapolateRight: "clamp",
              }),
              transform: `translateX(${interpolate(progress, [0, 1], [26, 0], {
                extrapolateRight: "clamp",
              })}px) scale(${interpolate(progress, [0, 1], [0.86, 1], {
                extrapolateRight: "clamp",
              })})`,
            }}
          >
            {glyph}
          </span>
        );
      })}
    </span>
  );
};

const FadeThroughRemotion = ({ text, textColor, frame, speed, timing }: RemotionRenderProps) => {
  const playhead = toPlayhead(frame, speed);
  const timingScale = normalizeTiming(timing);

  const ghostOpacity = interpolate(
    playhead,
    [0, 20 * timingScale, 42 * timingScale],
    [0, 0.35, 0],
    { extrapolateRight: "clamp" },
  );
  const mainProgress = interpolate(playhead, [8 * timingScale, 32 * timingScale], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <span
      style={{
        ...baseStyle,
        position: "relative",
        display: "inline-grid",
        placeItems: "center",
        color: textColor,
      }}
    >
      <span
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          display: "inline-grid",
          placeItems: "center",
          opacity: ghostOpacity,
          transform: `scale(${interpolate(playhead, [0, 20 * timingScale, 42 * timingScale], [0.96, 1.02, 1.03], {
            extrapolateRight: "clamp",
          })})`,
          filter: `blur(${interpolate(playhead, [0, 20 * timingScale, 42 * timingScale], [10, 0, 4], {
            extrapolateRight: "clamp",
          })}px)`,
        }}
      >
        {text}
      </span>
      <span
        style={{
          opacity: mainProgress,
          transform: `translateY(${interpolate(mainProgress, [0, 1], [10, 0])}px) scale(${interpolate(
            mainProgress,
            [0, 1],
            [1.03, 1],
          )})`,
          filter: `blur(${interpolate(mainProgress, [0, 1], [8, 0])}px)`,
        }}
      >
        {text}
      </span>
    </span>
  );
};

const BlurRevealRemotion = ({
  text,
  textColor,
  frame,
  fps,
  speed,
  timing,
}: RemotionRenderProps) => {
  const glyphs = toGlyphs(text);
  const playhead = toPlayhead(frame, speed);
  const timingScale = normalizeTiming(timing);

  return (
    <span style={{ ...baseStyle, color: textColor }}>
      {glyphs.map((glyph, index) => {
        const progress = settleSpring(playhead, fps, index * 2 * timingScale);

        return (
          <span
            key={`${glyph}-${index}`}
            style={{
              display: "inline-block",
              opacity: progress,
              filter: `blur(${interpolate(progress, [0, 1], [10, 0])}px)`,
              transform: `translateY(${interpolate(progress, [0, 1], [14, 0])}px)`,
            }}
          >
            {glyph}
          </span>
        );
      })}
    </span>
  );
};

const GradientSweepRemotion = ({
  text,
  textColor,
  frame,
  totalFrames,
  speed,
  timing,
}: RemotionRenderProps) => {
  const playhead = toPlayhead(frame, speed);
  const timingScale = normalizeTiming(timing);
  const sweep = interpolate(playhead, [0, totalFrames * timingScale], [120, -120], {
    extrapolateRight: "clamp",
  });

  return (
    <span
      style={{
        ...baseStyle,
        backgroundImage: `linear-gradient(100deg, ${textColor} 0%, ${gradientAccentPrimary} 24%, ${gradientAccentSecondary} 46%, ${textColor} 66%, ${gradientAccentPrimary} 100%)`,
        backgroundSize: "220% 100%",
        backgroundPosition: `${sweep}% 50%`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        opacity: interpolate(playhead, [0, 14 * timingScale], [0, 1], {
          extrapolateRight: "clamp",
        }),
      }}
    >
      {text}
    </span>
  );
};

const HighlightSweepRemotion = ({ text, textColor, frame, totalFrames, speed, timing }: RemotionRenderProps) => {
  const playhead = toPlayhead(frame, speed);
  const timingScale = normalizeTiming(timing);
  const sweep = interpolate(playhead, [0, totalFrames * timingScale], [120, -120], {
    extrapolateRight: "clamp",
  });

  return (
    <span
      style={{
        ...baseStyle,
        backgroundImage: `linear-gradient(106deg, ${textColor}55 0%, ${textColor}55 40%, ${textColor} 50%, ${textColor}55 60%, ${textColor}55 100%)`,
        backgroundSize: "240% 100%",
        backgroundPosition: `${sweep}% 50%`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        opacity: interpolate(playhead, [0, 12 * timingScale], [0, 1], {
          extrapolateRight: "clamp",
        }),
      }}
    >
      {text}
    </span>
  );
};

const EncryptedDecodeRemotion = ({ text, textColor, frame, speed, timing }: RemotionRenderProps) => {
  const glyphs = toGlyphs(text);
  const playhead = toPlayhead(frame, speed);
  const timingScale = normalizeTiming(timing);

  return (
    <span style={{ ...baseStyle, color: textColor }}>
      {glyphs.map((glyph, index) => {
        const revealFrame = 14 + index * 3 * timingScale;
        const encryptedGlyph = SYMBOLS[(Math.floor(playhead) + index * 13) % SYMBOLS.length];
        const isRevealed = playhead >= revealFrame || glyph === "\u00a0";

        return (
          <span
            key={`${glyph}-${index}`}
            style={{
              display: "inline-block",
              opacity: isRevealed ? 1 : 0.92,
              filter: isRevealed ? "blur(0px)" : "blur(0.8px)",
              transform: `translateY(${isRevealed ? 0 : -1}px)`,
            }}
          >
            {isRevealed ? glyph : encryptedGlyph}
          </span>
        );
      })}
    </span>
  );
};

const SplitRiseRemotion = ({
  text,
  textColor,
  frame,
  fps,
  speed,
  timing,
}: RemotionRenderProps) => {
  const words = text.split(" ");
  const playhead = toPlayhead(frame, speed);
  const timingScale = normalizeTiming(timing);

  return (
    <span style={{ ...baseStyle, color: textColor, columnGap: 12, rowGap: 2 }}>
      {words.map((word, index) => {
        const progress = settleSpring(playhead, fps, index * 6 * timingScale);

        return (
          <span
            key={`${word}-${index}`}
            style={{
              display: "inline-block",
              opacity: progress,
              transform: `translateY(${interpolate(progress, [0, 1], [30, 0])}px) skewY(${interpolate(
                progress,
                [0, 1],
                [7, 0],
              )}deg)`,
            }}
          >
            {word}
          </span>
        );
      })}
    </span>
  );
};

const ConnectedMorphRemotion = ({ text, textColor, frame, speed, timing }: RemotionRenderProps) => {
  const playhead = toPlayhead(frame, speed);
  const timingScale = normalizeTiming(timing);
  const progress = interpolate(playhead, [0, 34 * timingScale], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <span
      style={{
        ...baseStyle,
        color: textColor,
        opacity: progress,
        transform: `translateY(${interpolate(progress, [0, 1], [10, 0])}px) scale(${interpolate(
          progress,
          [0, 1],
          [0.92, 1],
        )})`,
        letterSpacing: `${interpolate(progress, [0, 1], [0.14, -0.02])}em`,
        filter: `blur(${interpolate(progress, [0, 1], [8, 0])}px)`,
      }}
    >
      {text}
    </span>
  );
};

const FlipInRemotion = ({
  text,
  textColor,
  frame,
  fps,
  speed,
  timing,
}: RemotionRenderProps) => {
  const glyphs = toGlyphs(text);
  const playhead = toPlayhead(frame, speed);
  const timingScale = normalizeTiming(timing);

  return (
    <span style={{ ...baseStyle, color: textColor, perspective: 1300 }}>
      {glyphs.map((glyph, index) => {
        const progress = settleSpring(playhead, fps, index * 3 * timingScale);

        return (
          <span
            key={`${glyph}-${index}`}
            style={{
              display: "inline-block",
              opacity: progress,
              transform: `rotateX(${interpolate(progress, [0, 1], [-82, 0])}deg) translateY(${interpolate(
                progress,
                [0, 1],
                [20, 0],
              )}px)`,
            }}
          >
            {glyph}
          </span>
        );
      })}
    </span>
  );
};

const ScalePopRemotion = ({ text, textColor, frame, speed, timing }: RemotionRenderProps) => {
  const playhead = toPlayhead(frame, speed);
  const timingScale = normalizeTiming(timing);
  const progress = interpolate(playhead, [0, 20 * timingScale, 44 * timingScale], [0, 1.08, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <span
      style={{
        ...baseStyle,
        color: textColor,
        opacity: interpolate(playhead, [0, 12 * timingScale], [0, 1], {
          extrapolateRight: "clamp",
        }),
        transform: `scale(${progress})`,
        filter: `blur(${interpolate(playhead, [0, 18 * timingScale], [8, 0], {
          extrapolateRight: "clamp",
        })}px)`,
      }}
    >
      {text}
    </span>
  );
};

const WipeRevealRemotion = ({
  text,
  textColor,
  frame,
  totalFrames,
  speed,
  timing,
}: RemotionRenderProps) => {
  const playhead = toPlayhead(frame, speed);
  const timingScale = normalizeTiming(timing);
  const clip = interpolate(playhead, [0, totalFrames * 0.4 * timingScale], [100, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <span
      style={{
        ...baseStyle,
        color: textColor,
        clipPath: `inset(0 ${clip}% 0 0)`,
        opacity: interpolate(playhead, [0, 10 * timingScale], [0, 1], {
          extrapolateRight: "clamp",
        }),
      }}
    >
      {text}
    </span>
  );
};

export const renderRemotionPreset = (id: PresetId, props: RemotionRenderProps) => {
  switch (id) {
    case "fade-up":
      return <FadeUpRemotion {...props} />;
    case "stagger-letters":
      return <StaggerLettersRemotion {...props} />;
    case "elastic-rtl":
      return <ElasticRtlRemotion {...props} />;
    case "fade-through":
      return <FadeThroughRemotion {...props} />;
    case "blur-reveal":
      return <BlurRevealRemotion {...props} />;
    case "gradient-sweep":
      return <GradientSweepRemotion {...props} />;
    case "highlight-sweep":
      return <HighlightSweepRemotion {...props} />;
    case "encrypted-decode":
      return <EncryptedDecodeRemotion {...props} />;
    case "split-rise":
      return <SplitRiseRemotion {...props} />;
    case "connected-morph":
      return <ConnectedMorphRemotion {...props} />;
    case "flip-in":
      return <FlipInRemotion {...props} />;
    case "scale-pop":
      return <ScalePopRemotion {...props} />;
    case "wipe-reveal":
      return <WipeRevealRemotion {...props} />;
    default:
      return <FadeUpRemotion {...props} />;
  }
};
