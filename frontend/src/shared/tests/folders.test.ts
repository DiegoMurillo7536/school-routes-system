import { describe, expect, it } from "vitest";

/** Lists the real files of the src folder by their path inside it, such as "routes/home/HomePage.tsx". */
class SourceFolder {
  static readonly ROOT = "/src/";
  /** Lazy loaders by path: only the paths are read, so no module runs. */
  private static readonly FILES = import.meta.glob("/src/**/*");
  /** This test file, which import.meta.glob leaves out because it is the one that calls it. */
  private static readonly THIS_FILE = import.meta.url
    .split(SourceFolder.ROOT)
    .slice(-1);
  private static readonly IN_TESTS_FOLDER = /(^|\/)tests\//;
  private static readonly TEST_NAME = /\.(test\.tsx?|testSupport\.ts)$/;
  private static readonly TEST_PLACE =
    /^(routes\/[^/]+|shared)\/tests\/[^/]+$/;
  private static readonly ROUTE_FOLDER_PLACE =
    /^routes\/[^/]+\/(components|services|utils|tests)\/[^/]+$/;
  private static readonly IN_COMPONENTS = /^routes\/[^/]+\/components\//;
  private static readonly IN_SERVICES_OR_UTILS =
    /^routes\/[^/]+\/(services|utils)\//;

  /** Return the path of every file, tests included. */
  static allFiles(): string[] {
    const otherFiles = Object.keys(SourceFolder.FILES).map((path) =>
      path.slice(SourceFolder.ROOT.length),
    );
    return [...otherFiles, ...SourceFolder.THIS_FILE];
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

  /** Return the path of every file of routes/ that is neither the page or the constants of its route nor directly in one of the folders a route can have. */
  static misplacedRouteFiles(): string[] {
    return SourceFolder.allFiles().filter(
      (path) =>
        path.startsWith("routes/") &&
        !SourceFolder.ROUTE_FOLDER_PLACE.test(path) &&
        !SourceFolder.isLooseRouteFile(path),
    );
  }

  /** Return the path of every file, at any depth, whose extension does not belong in the components/, services/ or utils/ folder of its route. */
  static wrongKindsInRouteFolders(): string[] {
    return SourceFolder.allFiles().filter(
      (path) =>
        (SourceFolder.IN_COMPONENTS.test(path) &&
          !/\.(tsx|css)$/.test(path)) ||
        (SourceFolder.IN_SERVICES_OR_UTILS.test(path) && !path.endsWith(".ts")),
    );
  }

  /** Say whether the path is the page or the constants file of a route, such as "routes/home/HomePage.tsx". */
  private static isLooseRouteFile(path: string): boolean {
    const [, route, ...rest] = path.split("/");
    const page = `${route.charAt(0).toUpperCase()}${route.slice(1)}Page.tsx`;
    return [page, "constants.ts"].includes(rest.join("/"));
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

/** Checks the lists of paths that break a rule. */
class PathExpectations {
  /** Expect no paths, or fail with the description and every path found. It is soft: the rest of the test still runs. */
  static expectNone(paths: string[], description: string): void {
    expect.soft(paths, `${description}: ${paths.join(", ")}`).toEqual([]);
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
    PathExpectations.expectNone(
      misplacedFiles,
      "files outside routes/ and shared/",
    );
    expect
      .soft(routeFolders, "folders directly in routes/")
      .toEqual(["demo", "home"]);
    PathExpectations.expectNone(missingPages, "missing route pages");
  });
});

describe("#33 S2 Keep the tests beside what they test", () => {
  it("#33 S2 keeps every test and test helper in the tests/ folder of its route or of shared/", () => {
    // Act
    const misplacedTests = SourceFolder.misplacedTests();
    const routesWithoutTests = SourceFolder.routesWithoutTests();
    const strangers = SourceFolder.strangersInTestFolders();

    // Assert
    PathExpectations.expectNone(
      misplacedTests,
      "tests outside routes/<route>/tests/ and shared/tests/",
    );
    PathExpectations.expectNone(
      routesWithoutTests,
      "routes without a test file",
    );
    PathExpectations.expectNone(
      strangers,
      "files in tests/ that are not tests or helpers",
    );
  });
});

describe("#33 S4 Group the files of a route by what they are", () => {
  it("#33 S4 keeps only the page and the constants loose in a route, and the other files in the folder of their kind", () => {
    // Act
    const misplacedFiles = SourceFolder.misplacedRouteFiles();
    const wrongKinds = SourceFolder.wrongKindsInRouteFolders();

    // Assert
    PathExpectations.expectNone(
      misplacedFiles,
      "files outside components/, services/, utils/ and tests/ of their route",
    );
    PathExpectations.expectNone(
      wrongKinds,
      "files of the wrong kind for their folder",
    );
  });
});
