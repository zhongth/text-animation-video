import { describe, expect, it } from "vitest";

import { PRESET_REGISTRY } from "@/lib/animation/preset-registry";

describe("preset registry", () => {
  it("contains 13 unique presets", () => {
    expect(PRESET_REGISTRY).toHaveLength(13);

    const ids = PRESET_REGISTRY.map((preset) => preset.id);
    const uniqueIds = new Set(ids);

    expect(uniqueIds.size).toBe(13);
  });

  it("contains render functions for live and remotion", () => {
    for (const preset of PRESET_REGISTRY) {
      expect(typeof preset.renderLive).toBe("function");
      expect(typeof preset.renderRemotion).toBe("function");
    }
  });
});
