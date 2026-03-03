"use client";

import type { CSSProperties } from "react";
import { motion } from "framer-motion";
import { useMemo } from "react";

import type { PresetId, RenderProps } from "@/lib/animation/preset-types";

const SYMBOLS = "!@#$%^&*()[]{}<>?/|+=-_";

const toGlyphs = (text: string): string[] =>
  Array.from(text.length === 0 ? " " : text).map((char) =>
    char === " " ? "\u00a0" : char,
  );

const baseTextClass =
  "text-balance text-center font-semibold leading-[1.05] tracking-tight";
const gradientAccentPrimary = "#38bdf8";
const gradientAccentSecondary = "#f59e0b";
const monochromeGradientAccentPrimary = "rgba(0,0,0,0.6)";
const monochromeGradientAccentSecondary = "rgba(0,0,0,0.2)";
const MIN_SPEED = 0.5;
const MAX_SPEED = 2;
const MIN_TIMING = 0.5;
const MAX_TIMING = 2;

const pickSymbol = (index: number): string =>
  SYMBOLS.charAt((index * 17 + 11) % SYMBOLS.length);

const normalizeSpeed = (speed: number): number => Math.min(Math.max(speed, MIN_SPEED), MAX_SPEED);

const normalizeTiming = (timing: number): number =>
  Math.min(Math.max(timing, MIN_TIMING), MAX_TIMING);

const scaleDuration = (duration: number, speed: number, timing = 1): number =>
  (duration * normalizeTiming(timing)) / normalizeSpeed(speed);

const scaleDelay = (delay: number, speed: number, timing = 1): number =>
  (delay * normalizeTiming(timing)) / normalizeSpeed(speed);

const toBaseTextStyle = (textColor: string): CSSProperties => ({
  color: textColor,
  fontSize: "var(--live-preview-font-size, clamp(42px,5vw,112px))",
});

const FadeUpLive = ({ text, textColor, speed, timing }: RenderProps) => (
  <motion.span
    className={baseTextClass}
    style={toBaseTextStyle(textColor)}
    initial={{ opacity: 0, y: 42 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: scaleDuration(0.6, speed, timing), ease: [0.2, 0.8, 0.2, 1] }}
  >
    {text}
  </motion.span>
);

const StaggerLettersLive = ({ text, textColor, speed, timing }: RenderProps) => {
  const glyphs = useMemo(() => toGlyphs(text), [text]);

  return (
    <motion.span
      className={`${baseTextClass} inline-flex flex-wrap justify-center`}
      style={toBaseTextStyle(textColor)}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: scaleDelay(0.04, speed, timing),
            delayChildren: scaleDelay(0.06, speed, timing),
          },
        },
      }}
    >
      {glyphs.map((glyph, index) => (
        <motion.span
          key={`${glyph}-${index}`}
          className="inline-block"
          variants={{
            hidden: { opacity: 0, y: 30, rotateX: -50 },
            visible: { opacity: 1, y: 0, rotateX: 0 },
          }}
          transition={{ duration: scaleDuration(0.45, speed), ease: "easeOut" }}
        >
          {glyph}
        </motion.span>
      ))}
    </motion.span>
  );
};

const ElasticRtlLive = ({ text, textColor, speed, timing }: RenderProps) => {
  const glyphs = useMemo(() => toGlyphs(text), [text]);

  return (
    <span
      className={`${baseTextClass} inline-flex flex-wrap justify-center`}
      style={toBaseTextStyle(textColor)}
    >
      {glyphs.map((glyph, index) => {
        const rtlIndex = glyphs.length - index - 1;

        return (
          <motion.span
            key={`${glyph}-${index}`}
            className="inline-block"
            initial={{ opacity: 0, x: 28, scale: 0.86 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 14,
              mass: 0.65,
              delay: rtlIndex * scaleDelay(0.045, speed, timing),
            }}
          >
            {glyph}
          </motion.span>
        );
      })}
    </span>
  );
};

const FadeThroughLive = ({ text, textColor, speed, timing }: RenderProps) => (
  <span
    className="relative inline-grid place-items-center"
    style={{
      ...toBaseTextStyle(textColor),
      lineHeight: 1.05,
    }}
  >
    <motion.span
      aria-hidden
      className={`${baseTextClass} absolute inset-0 inline-grid place-items-center`}
      style={{ color: textColor }}
      initial={{ opacity: 0, scale: 0.96, filter: "blur(10px)" }}
      animate={{
        opacity: [0, 0.35, 0],
        scale: [0.96, 1.02, 1.03],
        filter: ["blur(10px)", "blur(0px)", "blur(4px)"],
      }}
      transition={{
        duration: scaleDuration(0.9, speed, timing),
        times: [0, 0.58, 1],
        ease: "easeOut",
      }}
    >
      {text}
    </motion.span>
    <motion.span
      className={baseTextClass}
      style={{ color: textColor }}
      initial={{ opacity: 0, y: 10, scale: 1.03, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      transition={{
        duration: scaleDuration(0.62, speed, timing),
        delay: scaleDelay(0.12, speed, timing),
        ease: [0.2, 0.85, 0.2, 1],
      }}
    >
      {text}
    </motion.span>
  </span>
);

const BlurRevealLive = ({ text, textColor, speed, timing }: RenderProps) => {
  const glyphs = useMemo(() => toGlyphs(text), [text]);

  return (
    <span
      className={`${baseTextClass} inline-flex flex-wrap justify-center`}
      style={toBaseTextStyle(textColor)}
    >
      {glyphs.map((glyph, index) => (
        <motion.span
          key={`${glyph}-${index}`}
          className="inline-block"
          initial={{ opacity: 0, filter: "blur(14px)", y: 12 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{
            duration: scaleDuration(0.55, speed),
            delay: index * scaleDelay(0.032, speed, timing),
            ease: "easeOut",
          }}
        >
          {glyph}
        </motion.span>
      ))}
    </span>
  );
};

const GradientSweepLive = ({ text, textColor, speed, timing, playOnce = false }: RenderProps) => (
  <motion.span
    className={`${baseTextClass} inline-block bg-clip-text text-transparent`}
    style={{
      fontSize: "var(--live-preview-font-size, clamp(42px,5vw,112px))",
      backgroundImage: playOnce
        ? `linear-gradient(100deg, ${textColor} 0%, ${monochromeGradientAccentPrimary} 24%, ${monochromeGradientAccentSecondary} 46%, ${textColor} 66%, ${monochromeGradientAccentPrimary} 100%)`
        : `linear-gradient(100deg, ${textColor} 0%, ${gradientAccentPrimary} 24%, ${gradientAccentSecondary} 46%, ${textColor} 66%, ${gradientAccentPrimary} 100%)`,
      backgroundSize: "220% 100%",
    }}
    initial={{ backgroundPosition: "120% 50%", opacity: 0 }}
    animate={{ backgroundPosition: ["120% 50%", "0% 50%", "-120% 50%"], opacity: [0, 1, 1] }}
    transition={{
      duration: scaleDuration(1.6, speed, timing),
      ease: "easeInOut",
      times: [0, 0.25, 1],
    }}
  >
    {text}
  </motion.span>
);

const HighlightSweepLive = ({ text, textColor, speed, timing }: RenderProps) => (
  <motion.span
    className={`${baseTextClass} inline-block bg-clip-text text-transparent`}
    style={{
      fontSize: "var(--live-preview-font-size, clamp(42px,5vw,112px))",
      backgroundImage: `linear-gradient(106deg, ${textColor}55 0%, ${textColor}55 40%, ${textColor} 50%, ${textColor}55 60%, ${textColor}55 100%)`,
      backgroundSize: "240% 100%",
    }}
    initial={{ backgroundPosition: "120% 50%", opacity: 0 }}
    animate={{ backgroundPosition: ["120% 50%", "0% 50%", "-120% 50%"], opacity: [0, 1, 1] }}
    transition={{
      duration: scaleDuration(1.45, speed, timing),
      ease: "easeInOut",
      times: [0, 0.22, 1],
    }}
  >
    {text}
  </motion.span>
);

const EncryptedDecodeLive = ({ text, textColor, speed, timing }: RenderProps) => {
  const glyphs = useMemo(() => toGlyphs(text), [text]);
  const glyphDelay = scaleDelay(0.028, speed, timing);

  return (
    <span
      className={`${baseTextClass} inline-flex flex-wrap justify-center`}
      style={toBaseTextStyle(textColor)}
    >
      {glyphs.map((glyph, index) => {
        const encrypted = glyph === "\u00a0" ? glyph : pickSymbol(index);

        return (
          <span key={`${glyph}-${index}`} className="relative inline-block">
            <motion.span
              aria-hidden
              className="absolute inset-0 inline-block"
              initial={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              animate={{ opacity: 0, filter: "blur(6px)", y: -8 }}
              transition={{ duration: scaleDuration(0.38, speed), delay: index * glyphDelay }}
            >
              {encrypted}
            </motion.span>
            <motion.span
              className="inline-block"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: scaleDuration(0.42, speed),
                delay: index * glyphDelay + scaleDelay(0.2, speed, timing),
                ease: "easeOut",
              }}
            >
              {glyph}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
};

const SplitRiseLive = ({ text, textColor, speed, timing }: RenderProps) => {
  const words = useMemo(() => text.split(" "), [text]);

  return (
    <span
      className={`${baseTextClass} inline-flex flex-wrap justify-center gap-x-3`}
      style={toBaseTextStyle(textColor)}
    >
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          className="inline-block"
          initial={{ opacity: 0, y: 38, skewY: 7 }}
          animate={{ opacity: 1, y: 0, skewY: 0 }}
          transition={{
            duration: scaleDuration(0.58, speed),
            delay: index * scaleDelay(0.1, speed, timing),
            ease: [0.21, 0.78, 0.22, 1],
          }}
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
};

const ConnectedMorphLive = ({ text, textColor, speed, timing }: RenderProps) => (
  <motion.span
    className={baseTextClass}
    style={toBaseTextStyle(textColor)}
    initial={{
      opacity: 0,
      y: 10,
      scale: 0.92,
      letterSpacing: "0.14em",
      filter: "blur(8px)",
    }}
    animate={{
      opacity: 1,
      y: 0,
      scale: 1,
      letterSpacing: "-0.02em",
      filter: "blur(0px)",
    }}
    transition={{
      duration: scaleDuration(0.86, speed, timing),
      ease: [0.19, 0.9, 0.2, 1],
    }}
  >
    {text}
  </motion.span>
);

const FlipInLive = ({ text, textColor, speed, timing }: RenderProps) => {
  const glyphs = useMemo(() => toGlyphs(text), [text]);

  return (
    <span
      className={`${baseTextClass} inline-flex flex-wrap justify-center [perspective:1200px]`}
      style={toBaseTextStyle(textColor)}
    >
      {glyphs.map((glyph, index) => (
        <motion.span
          key={`${glyph}-${index}`}
          className="inline-block [transform-style:preserve-3d]"
          initial={{ opacity: 0, rotateX: -88, y: 22 }}
          animate={{ opacity: 1, rotateX: 0, y: 0 }}
          transition={{
            duration: scaleDuration(0.5, speed),
            delay: index * scaleDelay(0.04, speed, timing),
            ease: [0.26, 0.8, 0.22, 1],
          }}
        >
          {glyph}
        </motion.span>
      ))}
    </span>
  );
};

const ScalePopLive = ({ text, textColor, speed, timing }: RenderProps) => (
  <motion.span
    className={baseTextClass}
    style={toBaseTextStyle(textColor)}
    initial={{ opacity: 0, scale: 0.8, filter: "blur(7px)" }}
    animate={{
      opacity: [0, 1, 1],
      scale: [0.8, 1.08, 1],
      filter: ["blur(7px)", "blur(0px)", "blur(0px)"],
    }}
    transition={{
      duration: scaleDuration(0.85, speed, timing),
      ease: [0.15, 0.9, 0.25, 1],
      times: [0, 0.62, 1],
    }}
  >
    {text}
  </motion.span>
);

const WipeRevealLive = ({ text, textColor, speed, timing }: RenderProps) => (
  <motion.span
    className={baseTextClass}
    style={{
      ...toBaseTextStyle(textColor),
      clipPath: "inset(0 100% 0 0)",
    }}
    initial={{ clipPath: "inset(0 100% 0 0)", opacity: 0 }}
    animate={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
    transition={{ duration: scaleDuration(0.72, speed, timing), ease: [0.33, 1, 0.68, 1] }}
  >
    {text}
  </motion.span>
);

export const renderLivePreset = (id: PresetId, props: RenderProps) => {
  switch (id) {
    case "fade-up":
      return <FadeUpLive {...props} />;
    case "stagger-letters":
      return <StaggerLettersLive {...props} />;
    case "elastic-rtl":
      return <ElasticRtlLive {...props} />;
    case "fade-through":
      return <FadeThroughLive {...props} />;
    case "blur-reveal":
      return <BlurRevealLive {...props} />;
    case "gradient-sweep":
      return <GradientSweepLive {...props} />;
    case "highlight-sweep":
      return <HighlightSweepLive {...props} />;
    case "encrypted-decode":
      return <EncryptedDecodeLive {...props} />;
    case "split-rise":
      return <SplitRiseLive {...props} />;
    case "connected-morph":
      return <ConnectedMorphLive {...props} />;
    case "flip-in":
      return <FlipInLive {...props} />;
    case "scale-pop":
      return <ScalePopLive {...props} />;
    case "wipe-reveal":
      return <WipeRevealLive {...props} />;
    default:
      return <FadeUpLive {...props} />;
  }
};
