import { describe, expect, it } from "vitest";
import { siteModeForHost } from "./site-mode";

describe("siteModeForHost", () => {
  it("keeps the course site on thedaniel.site", () => {
    expect(siteModeForHost("thedaniel.site")).toBe("courses");
    expect(siteModeForHost("www.thedaniel.site")).toBe("courses");
  });
  it("restores the course homepage regardless of hostname", () => {
    expect(siteModeForHost("theabhi.life")).toBe("courses");
    expect(siteModeForHost("www.theabhi.life")).toBe("courses");
    expect(siteModeForHost("localhost:8080")).toBe("courses");
    expect(siteModeForHost("example.vercel.app")).toBe("courses");
    expect(siteModeForHost(null)).toBe("courses");
  });
});
