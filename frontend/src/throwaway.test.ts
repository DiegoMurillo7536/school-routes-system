import { describe, expect, it } from "vitest";

describe("Throwaway check", () => {
  it("fails on purpose", () => {
    expect("a failing test").toBe("reported");
  });
});
