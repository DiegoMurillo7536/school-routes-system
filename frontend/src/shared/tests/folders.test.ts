import { describe, expect, it } from "vitest";

/** Lists the real files of the src folder by their path inside it, such as "routes/home/HomePage.tsx". */
class SourceFolder {
  private static readonly ROOT = "/src/";
  /** Lazy loaders by path: only the paths are read, so no module runs. */
  private static readonly FILES = import.meta.glob("/src/**/*");
  private static readonly TEST_FILE =
    /(^|\/)tests\/|\.test\.tsx?$|\.testSupport\.ts$/;

  /** Return the path of every file, tests included. */
  static allFiles(): string[] {
    return Object.keys(SourceFolder.FILES).map((path) =>
      path.slice(SourceFolder.ROOT.length),
    );
  }

  /** Return the path of every file that is not a test or a test helper. */
  static productionFiles(): string[] {
    return SourceFolder.allFiles().filter(
      (path) => !SourceFolder.TEST_FILE.test(path),
    );
  }

  /** Return the sorted names of the folders directly inside the given folder. */
  static foldersIn(folder: string): string[] {
    const names = SourceFolder.allFiles()
      .filter((path) => path.startsWith(`${folder}/`))
      .map((path) => path.slice(folder.length + 1).split("/"))
      .filter((parts) => parts.length > 1)
      .map(([name]) => name);
    return [...new Set(names)].sort();
  }
}

describe("#33 S1 Keep each route in its own folder", () => {
  it("#33 S1 keeps only the entry files outside routes/ and shared/, and one folder with its page per route", () => {
    // Arrange
    const entryFiles = ["main.tsx", "App.tsx", "index.css"];
    const routePages = ["routes/demo/DemoPage.tsx", "routes/home/HomePage.tsx"];

    // Act
    const files = SourceFolder.productionFiles();
    const routeFolders = SourceFolder.foldersIn("routes");

    // Assert
    const misplacedFiles = files.filter(
      (path) =>
        !/^(routes|shared)\//.test(path) && !entryFiles.includes(path),
    );
    const missingPages = routePages.filter((path) => !files.includes(path));
    expect
      .soft(
        misplacedFiles,
        `files outside routes/ and shared/: ${misplacedFiles.join(", ")}`,
      )
      .toEqual([]);
    expect
      .soft(routeFolders, "folders directly in routes/")
      .toEqual(["demo", "home"]);
    expect
      .soft(missingPages, `missing route pages: ${missingPages.join(", ")}`)
      .toEqual([]);
  });
});
