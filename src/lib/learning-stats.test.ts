import { describe, expect, it } from "vitest";
import { completedCount, formatWatchTime, totalWatchSeconds } from "./learning-stats";

describe("totalWatchSeconds", () => {
  it("caps each row at the video length", () => {
    expect(
      totalWatchSeconds([
        { position_seconds: 900, duration_seconds: 600 },
        { position_seconds: 120, duration_seconds: 600 },
      ]),
    ).toBe(720);
  });

  it("counts rows with no duration and ignores bad values", () => {
    expect(totalWatchSeconds([{ position_seconds: 45 }, { position_seconds: null }, {}])).toBe(45);
  });

  it("handles empty input", () => {
    expect(totalWatchSeconds(null)).toBe(0);
    expect(totalWatchSeconds([])).toBe(0);
  });
});

describe("formatWatchTime", () => {
  it("shows seconds, minutes and hours", () => {
    expect(formatWatchTime(0)).toBe("0s");
    expect(formatWatchTime(45)).toBe("45s");
    expect(formatWatchTime(110)).toBe("1m");
    expect(formatWatchTime(3725)).toBe("1h 2m");
    expect(formatWatchTime(7200)).toBe("2h");
  });
});

describe("completedCount", () => {
  it("counts only completed rows", () => {
    expect(completedCount([{ completed: true }, { completed: false }, { completed: null }])).toBe(1);
    expect(completedCount(null)).toBe(0);
  });
});
