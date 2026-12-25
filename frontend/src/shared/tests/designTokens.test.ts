import { describe, expect, it } from "vitest";
import {
  ApprovedPalette,
  Contrast,
  DesignTokens,
  TextPairs,
} from "@/shared/tests/DesignTokens.testSupport";
import {
  ColorStandard,
  CornerStandard,
  SiteSource,
  SourceFile,
  TextSizeStandard,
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

describe("#50 S3 Reject a text size outside the standard", () => {
  it("#50 S3 uses only text sizes of the standard on the site", () => {
    // Arrange
    const files = SiteSource.files();

    // Act
    const strays = TextSizeStandard.straysIn(files);

    // Assert
    expect(files).not.toEqual([]);
    expect(
      strays,
      `text sizes outside the standard:\n${strays.join("\n")}`,
    ).toEqual([]);
  });

  it.each([
    { source: '"p-4 text-[17px]"', size: "17px" },
    { source: '"sm:text-7xl"', size: "7xl" },
  ])("#50 S3 names the file and the size of $source", ({ source, size }) => {
    // Arrange
    const page = new SourceFile("src/Page.tsx", source);

    // Act
    const strays = TextSizeStandard.straysIn([page]);

    // Assert
    expect(strays).toEqual([`src/Page.tsx: ${size}`]);
  });

  it("#50 S3 accepts a page that follows the standard", () => {
    // Arrange
    const page = new SourceFile(
      "src/Page.tsx",
      '"text-lg sm:text-2xl text-brand-950"',
    );

    // Act
    const strays = TextSizeStandard.straysIn([page]);

    // Assert
    expect(strays).toEqual([]);
  });
});

describe("#50 S4 Reject a corner outside the standard", () => {
  it("#50 S4 defines only the corner tokens of the standard", () => {
    // Act
    const tokens = CornerStandard.siteTokens();

    // Assert
    expect(tokens, `corner tokens in @theme of ${DesignTokens.FILE}`).toEqual(
      CornerStandard.TOKENS,
    );
  });

  it("#50 S4 uses only corners of the standard on the site", () => {
    // Arrange
    const files = SiteSource.files();

    // Act
    const strays = CornerStandard.straysIn(files);

    // Assert
    expect(files).not.toEqual([]);
    expect(
      strays,
      `corners outside the standard:\n${strays.join("\n")}`,
    ).toEqual([]);
  });

  it.each([
    { source: '"p-4 rounded-[18px]"', corner: "18px" },
    { source: '"sm:rounded-bl-xl"', corner: "xl" },
    { source: '"p-4 rounded"', corner: "rounded" },
  ])(
    "#50 S4 names the file and the corner of $source",
    ({ source, corner }) => {
      // Arrange
      const page = new SourceFile("src/Page.tsx", source);

      // Act
      const strays = CornerStandard.straysIn([page]);

      // Assert
      expect(strays).toEqual([`src/Page.tsx: ${corner}`]);
    },
  );

  it("#50 S4 accepts a page that follows the standard", () => {
    // Arrange
    const page = new SourceFile(
      "src/Page.tsx",
      '"rounded-card rounded-bl-small sm:rounded-full rounded-t-none"',
    );

    // Act
    const strays = CornerStandard.straysIn([page]);

    // Assert
    expect(strays).toEqual([]);
  });
});

describe("#50 S5 Read every text easily", () => {
  it.each(TextPairs.ROWS)(
    "#50 S5 reads $text on $background easily",
    ({ text, background }) => {
      // Act
      const contrast = Contrast.between(
        TextPairs.valueOf(text),
        TextPairs.valueOf(background),
      );

      // Assert
      expect(
        contrast,
        `${text} on ${background} has a contrast of ${contrast.toFixed(2)}`,
      ).toBeGreaterThanOrEqual(Contrast.MINIMUM);
    },
  );

  it("#50 S5 measures the known contrast of black on white", () => {
    // Act
    const contrast = Contrast.between("#000000", "#ffffff");

    // Assert
    expect(contrast).toBeCloseTo(21);
  });
});
