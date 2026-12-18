import { describe, expect, it, vi } from "vitest";

import { tryNotify } from "@/lib/notify";

describe("contact notification", () => {
  it("never throws when the email fails, so the form still succeeds", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(
      tryNotify(async () => {
        throw new Error("email service down");
      }),
    ).resolves.toBe(false);
    log.mockRestore();
  });

  it("reports a sent notification", async () => {
    await expect(tryNotify(async () => {})).resolves.toBe(true);
  });
});
