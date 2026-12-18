import { describe, expect, it } from "vitest";

import { focalFromClick, focalPosition, formatFocal, parseFocal } from "@/lib/focal";

describe("image focal point", () => {
  const rect = { left: 100, top: 50, width: 400, height: 200 };

  it("turns a click on the picture into whole percentages", () => {
    expect(focalFromClick(200, 100, rect)).toEqual({ x: 25, y: 25 });
    expect(focalFromClick(500, 250, rect)).toEqual({ x: 100, y: 100 });
  });

  it("keeps the point inside the picture", () => {
    expect(focalFromClick(20, 900, rect)).toEqual({ x: 0, y: 100 });
    expect(focalFromClick(10, 10, { ...rect, width: 0 })).toEqual({ x: 50, y: 50 });
    expect(formatFocal(-5, 140.6)).toBe("0% 100%");
  });

  it("uses the saved point as the crop position and the center when none is saved", () => {
    expect(focalPosition("30% 12%")).toBe("30% 12%");
    expect(focalPosition(null)).toBe("50% 50%");
    expect(parseFocal("30% 12%")).toEqual({ x: 30, y: 12 });
  });

  it("never passes anything but a valid point to the page", () => {
    expect(focalPosition("top; background:url(x)")).toBe("50% 50%");
    expect(focalPosition("120% 10%")).toBe("50% 50%");
    expect(focalPosition("10% 10% 10%")).toBe("50% 50%");
  });
});
