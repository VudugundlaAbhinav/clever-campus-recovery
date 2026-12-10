import { describe, expect, it } from "vitest";
import { generatePin, hoursFromLostToFound, verificationPassed, zoneHops } from "@/lib/detect/shared";

describe("DetectAI rules", () => {
  it("unlocks a claim only when both hidden-detail answers are correct", () => {
    expect(verificationPassed([true, true])).toBe(true);
    expect(verificationPassed([true, false])).toBe(false);
    expect(verificationPassed([false, false])).toBe(false);
    expect(verificationPassed([true])).toBe(false);
  });

  it("issues a 4-digit Recovery PIN", () => {
    for (let i = 0; i < 50; i++) expect(generatePin()).toMatch(/^\d{4}$/);
  });

  it("measures location proximity between campus zones", () => {
    expect(zoneHops("Library", "Library")).toBe(0);
    expect(zoneHops("Library", "Canteen")).toBe(1);
    expect(zoneHops("Main Gate", "Hostel")).toBe(3);
    expect(zoneHops("Hostel", "Main Gate")).toBe(3);
  });

  it("measures the time difference from lost to found", () => {
    expect(hoursFromLostToFound("2026-12-10T08:00:00Z", "2026-12-10T10:30:00Z")).toBe(2.5);
    expect(hoursFromLostToFound("2026-12-10T08:00:00Z", "2026-12-10T07:00:00Z")).toBe(-1);
  });
});
