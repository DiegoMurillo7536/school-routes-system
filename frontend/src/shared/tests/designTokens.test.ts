import { describe, expect, it } from "vitest";
import {
  ApprovedPalette,
  DesignTokens,
} from "@/shared/tests/DesignTokens.testSupport";
import {
  ColorStandard,
  SiteSource,
  SourceFile,
} from "@/shared/tests/SiteStyles.testSupport";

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

describe("#50 S2 Reject a color outside the standard", () => {
  it("#50 S2 uses only colors of the standard on the site", () => {
    // Arrange
    const files = SiteSource.files();

    // Act
    const strays = ColorStandard.straysIn(files);

    // Assert
    expect(files).not.toEqual([]);
    expect(
      strays,
      `colors outside the standard:\n${strays.join("\n")}`,
    ).toEqual([]);
  });

  it("#50 S2 defines only the color tokens of the standard", () => {
    // Act
    const strays = ColorStandard.strayTokens();

    // Assert
    expect(
      strays,
      `color tokens outside the standard in ${DesignTokens.FILE}:\n${strays.join("\n")}`,
    ).toEqual([]);
  });

  it.each([
    { source: '"p-4 hover:bg-red-500/50"', color: "red-500" },
    { source: '"text-[#123456]"', color: "#123456" },
    { source: '"border-t-persian-blue-400"', color: "persian-blue-400" },
    { source: '"text-unknown"', color: "unknown" },
    { source: '"shadow-[0_1px_0_var(--color-black)]"', color: "black" },
  ])("#50 S2 names the file and the color of $source", ({ source, color }) => {
    // Arrange
    const page = new SourceFile("src/Page.tsx", source);

    // Act
    const strays = ColorStandard.straysIn([page]);

    // Assert
    expect(strays).toEqual([`src/Page.tsx: ${color}`]);
  });

  it("#50 S2 accepts a page that follows the standard", () => {
    // Arrange
    const page = new SourceFile(
      "src/Page.tsx",
      `// Not "bg-red-500".
      "bg-brand-600 text-lg text-white/80 border-t border-slate-300 fill-sea"
      "outline-3 outline-offset-2 shadow-[0_1px_0_var(--color-sea-foam)]"`,
    );

    // Act
    const strays = ColorStandard.straysIn([page]);

    // Assert
    expect(strays).toEqual([]);
  });
});
