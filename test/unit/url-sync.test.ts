import { describe, expect, it } from "vitest";

import { parseStudioStateFromSearch, serializeStudioStateToSearch } from "@/lib/state/url-sync";

describe("url-sync", () => {
  it("serializes state to query params", () => {
    const query = serializeStudioStateToSearch({
      text: "Hello world",
      presetId: "wipe-reveal",
      bgColor: "#112233",
      textColor: "#eef0f2",
      speed: 1.35,
      timing: 0.9,
    });

    expect(query).toContain("t=Hello+world");
    expect(query).toContain("p=wipe-reveal");
    expect(query).toContain("bg=112233");
    expect(query).toContain("fg=eef0f2");
    expect(query).toContain("sp=1.35");
    expect(query).toContain("tm=0.9");
  });

  it("round trips valid values", () => {
    const parsed = parseStudioStateFromSearch(
      "?t=Sharp+copy&p=gradient-sweep&bg=0f172a&fg=f8fafc&sp=1.4&tm=1.3",
    );

    expect(parsed.text).toBe("Sharp copy");
    expect(parsed.presetId).toBe("gradient-sweep");
    expect(parsed.bgColor).toBe("#0f172a");
    expect(parsed.textColor).toBe("#f8fafc");
    expect(parsed.speed).toBe(1.4);
    expect(parsed.timing).toBe(1.3);
  });

  it("falls back from invalid values", () => {
    const parsed = parseStudioStateFromSearch("?p=unknown&bg=zzz&fg=12&sp=-9&tm=99");

    expect(parsed.presetId).toBe("fade-up");
    expect(parsed.bgColor).toBe("#ffffff");
    expect(parsed.textColor).toBe("#1e1e1e");
    expect(parsed.speed).toBe(0.5);
    expect(parsed.timing).toBe(1.5);
  });
});
