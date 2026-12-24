import { describe, expect, it } from "vitest";
import indexHtml from "../../../index.html?raw";

/** Reads the files that Vite copies as they are from the public folder to the site root. */
class PublicFolder {
  private static readonly FILES = import.meta.glob<string>("../../../public/**/*", {
    query: "?raw",
    import: "default",
    eager: true,
  });

  /** Return the text of the public file served at the given URL path, or undefined if there is none. */
  static read(urlPath: string): string | undefined {
    return PublicFolder.FILES[`../../../public${urlPath}`];
  }
}

describe("#10 S3 Identify the browser tab as Trayo", () => {
  it('#10 S3 has the title "Trayo" and one icon link to an SVG file that exists in the public folder', () => {
    // Arrange
    const parser = new DOMParser();

    // Act
    const page = parser.parseFromString(indexHtml, "text/html");

    // Assert
    const iconLinks = page.querySelectorAll('link[rel="icon"]');
    expect.soft(page.title).toBe("Trayo");
    expect(iconLinks).toHaveLength(1);
    const iconPath = iconLinks[0].getAttribute("href") ?? "";
    const iconFile = PublicFolder.read(iconPath);
    expect(iconFile, `public file for "${iconPath}"`).toBeDefined();
    const icon = parser.parseFromString(iconFile ?? "", "image/svg+xml");
    expect(icon.documentElement.localName).toBe("svg");
  });
});
