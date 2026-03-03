import { describe, expect, it } from "vitest";

import { getContrastRatio, isLowContrast } from "@/lib/accessibility/contrast";

describe("contrast", () => {
  it("computes known white/black ratio", () => {
    expect(getContrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 2);
  });

  it("flags low contrast combinations", () => {
    expect(isLowContrast("#777777", "#888888")).toBe(true);
    expect(isLowContrast("#ffffff", "#111111")).toBe(false);
  });

  it("handles invalid colors safely", () => {
    expect(getContrastRatio("bad", "#000000")).toBeNull();
    expect(isLowContrast("bad", "#000000")).toBe(false);
  });
});
