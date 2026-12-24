import { describe, expect, it } from "vitest";

/** Lists the real files of the src folder by their path inside it, such as "routes/home/HomePage.tsx". */
class SourceFolder {
  private static readonly ROOT = "/src/";
  /** Lazy loaders by path: only the paths are read, so no module runs. */
  private static readonly FILES = import.meta.glob("/src/**/*");
  private static readonly IN_TESTS_FOLDER = /(^|\/)tests\//;
  private static readonly TEST_NAME = /\.(test\.tsx?|testSupport\.ts)$/;
  private static readonly TEST_PLACE =
    /^(routes\/[^/]+|shared)\/tests\/[^/]+$/;

  /** Return the path of every file, tests included. */
  static allFiles(): string[] {
    return Object.keys(SourceFolder.FILES).map((path) =>
      path.slice(SourceFolder.ROOT.length),
    );
  }

  /** Return the path of every file that is not a test or a test helper. */
  static productionFiles(): string[] {
    return SourceFolder.allFiles().filter(
      (path) =>
        !SourceFolder.IN_TESTS_FOLDER.test(path) &&
        !SourceFolder.TEST_NAME.test(path),
    );
  }

  /** Return the path of every test or test helper that is not directly in the tests/ folder of a route or of shared/. */
  static misplacedTests(): string[] {
    return SourceFolder.allFiles().filter(
      (path) =>
        SourceFolder.TEST_NAME.test(path) &&
        !SourceFolder.TEST_PLACE.test(path),
    );
  }

  /** Return the path of every file inside a tests/ folder that is neither a test nor a test helper. */
  static strangersInTestFolders(): string[] {
    return SourceFolder.allFiles().filter(
      (path) =>
        SourceFolder.IN_TESTS_FOLDER.test(path) &&
        !SourceFolder.TEST_NAME.test(path),
    );
  }

  /** Return the names of the routes without a test file directly in their tests/ folder. */
  static routesWithoutTests(): string[] {
    const files = SourceFolder.allFiles();
    return SourceFolder.foldersIn("routes").filter(
      (route) =>
        !files.some(
          (path) =>
            path.startsWith(`routes/${route}/tests/`) &&
            SourceFolder.TEST_PLACE.test(path) &&
            /\.test\.tsx?$/.test(path),
        ),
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

describe("#33 S2 Keep the tests beside what they test", () => {
  it("#33 S2 keeps every test and test helper in the tests/ folder of its route or of shared/", () => {
    // Act
    const misplacedTests = SourceFolder.misplacedTests();
    const routesWithoutTests = SourceFolder.routesWithoutTests();
    const strangers = SourceFolder.strangersInTestFolders();

    // Assert
    expect
      .soft(
        misplacedTests,
        `tests outside routes/<route>/tests/ and shared/tests/: ${misplacedTests.join(", ")}`,
      )
      .toEqual([]);
    expect
      .soft(
        routesWithoutTests,
        `routes without a test file: ${routesWithoutTests.join(", ")}`,
      )
      .toEqual([]);
    expect
      .soft(
        strangers,
        `files in tests/ that are not tests or helpers: ${strangers.join(", ")}`,
      )
      .toEqual([]);
  });
});
