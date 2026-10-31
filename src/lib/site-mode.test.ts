import { describe, expect, it } from "vitest";
import { siteModeForHost } from "./site-mode";

describe("siteModeForHost", () => {
  it("keeps the course site on thedaniel.site", () => {
    expect(siteModeForHost("thedaniel.site")).toBe("courses");
    expect(siteModeForHost("www.thedaniel.site")).toBe("courses");
  });
  it("shows the personal site on theabhi.life", () => {
    expect(siteModeForHost("theabhi.life")).toBe("personal");
    expect(siteModeForHost("www.theabhi.life")).toBe("personal");
  });
});
