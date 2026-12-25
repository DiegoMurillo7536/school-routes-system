import { describe, expect, it } from "vitest";
import {
  ApprovedPalette,
  DesignTokens,
} from "@/shared/tests/DesignTokens.testSupport";

describe("#50 S1 Use the colors of the approved palette", () => {
  it.each(ApprovedPalette.ROWS)(
    "#50 S1 defines $name as $value",
    ({ token, value }) => {
      // Act
      const color = DesignTokens.all().get(token);

      // Assert
      expect(
        color?.toUpperCase(),
        `${token} in @theme of ${DesignTokens.FILE}`,
      ).toBe(value);
    },
  );
});
