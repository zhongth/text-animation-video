interface RgbColor {
  r: number;
  g: number;
  b: number;
}

const HEX_COLOR = /^#?[0-9a-fA-F]{6}$/;

const srgbToLinear = (value: number): number => {
  const normalized = value / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
};

const toRgb = (hexColor: string): RgbColor | null => {
  if (!HEX_COLOR.test(hexColor)) {
    return null;
  }

  const normalized = hexColor.replace("#", "");

  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16),
  };
};

export const getRelativeLuminance = (hexColor: string): number | null => {
  const rgb = toRgb(hexColor);
  if (!rgb) {
    return null;
  }

  const red = srgbToLinear(rgb.r);
  const green = srgbToLinear(rgb.g);
  const blue = srgbToLinear(rgb.b);

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

export const getContrastRatio = (
  foregroundHex: string,
  backgroundHex: string,
): number | null => {
  const foreground = getRelativeLuminance(foregroundHex);
  const background = getRelativeLuminance(backgroundHex);

  if (foreground === null || background === null) {
    return null;
  }

  const lighter = Math.max(foreground, background);
  const darker = Math.min(foreground, background);

  return (lighter + 0.05) / (darker + 0.05);
};

export const isLowContrast = (
  foregroundHex: string,
  backgroundHex: string,
  minimumRatio = 4.5,
): boolean => {
  const ratio = getContrastRatio(foregroundHex, backgroundHex);
  if (ratio === null) {
    return false;
  }

  return ratio < minimumRatio;
};
