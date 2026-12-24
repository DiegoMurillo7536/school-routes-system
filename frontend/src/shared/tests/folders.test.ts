// @ts-expect-error: the project does not install the types of Node.
import { readFileSync } from "node:fs";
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
  private static readonly ROUTE_FOLDER_PLACE =
    /^routes\/[^/]+\/(components|services|utils|tests)\/[^/]+$/;
  private static readonly IN_COMPONENTS = /^routes\/[^/]+\/components\//;
  private static readonly IN_SERVICES_OR_UTILS =
    /^routes\/[^/]+\/(services|utils)\//;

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

/** One import: the importing file and what it imports, as a path inside src for a file or as a name for a package. */
interface SourceImport {
  file: string;
  target: string;
}

/** Reads the imports written in the source text of every TypeScript and CSS file of the src folder. */
class SourceImports {
  private static readonly ROOT = "/src/";
  private static readonly SOURCE_NAME = /\.(tsx?|css)$/;
  /** Matches the path after "from" (imports and re-exports, on one or several lines), "import" (side effects and CSS) or "import(", with any comments between them. */
  private static readonly QUOTED_PATH =
    /\b(?:from|import)(?:\s|\/\*[\s\S]*?\*\/|\/\/.*\n)*(?:\((?:\s|\/\*[\s\S]*?\*\/|\/\/.*\n)*|url\(\s*)?(["'`])([^"'`\n]+)\1/g;
  /** Matches the path of a CSS import that has url() without quotes. */
  private static readonly UNQUOTED_CSS_PATH =
    /@import\s+url\(\s*([^"'\s)]+)\s*\)/g;

  /** Return every import of every file, tests included. */
  static all(): SourceImport[] {
    return SourceFolder.allFiles()
      .filter((file) => SourceImports.SOURCE_NAME.test(file))
      .flatMap((file) =>
        SourceImports.pathsIn(SourceImports.textOf(file)).map(
          (importedPath) => ({
            file,
            target: SourceImports.resolve(file, importedPath),
          }),
        ),
      );
  }

  /** Return the "file -> target" pairs in which a route imports from another route. */
  static betweenRoutes(): string[] {
    return SourceImports.describe(
      SourceImports.all().filter(({ file, target }) => {
        const from = SourceImports.routeOf(file);
        const to = SourceImports.routeOf(target);
        return from !== undefined && to !== undefined && from !== to;
      }),
    );
  }

  /** Return the "file -> target" pairs in which a file of shared/ imports from routes/. */
  static fromSharedToRoutes(): string[] {
    return SourceImports.describe(
      SourceImports.all().filter(
        ({ file, target }) =>
          file.startsWith("shared/") && /^routes(\/|$)/.test(target),
      ),
    );
  }

  /** Return what the given file imports. */
  static targetsOf(file: string): string[] {
    return SourceImports.all()
      .filter((sourceImport) => sourceImport.file === file)
      .map(({ target }) => target);
  }

  /** Return the source text of the file, read from disk because Vitest empties every CSS module, even with "?raw". Tests run from the frontend folder. */
  private static textOf(file: string): string {
    return readFileSync(`src/${file}`, "utf8");
  }

  /** Return the imported paths as they are written in the given source text. */
  private static pathsIn(text: string): string[] {
    return [
      ...[...text.matchAll(SourceImports.QUOTED_PATH)].map((match) => match[2]),
      ...[...text.matchAll(SourceImports.UNQUOTED_CSS_PATH)].map(
        (match) => match[1],
      ),
    ];
  }

  /** Return the path inside src that a relative or root path points to from the given file, or a package name unchanged. */
  private static resolve(file: string, importedPath: string): string {
    if (!/^[./]/.test(importedPath)) {
      return importedPath;
    }
    const { pathname } = new URL(
      importedPath,
      `file://${SourceImports.ROOT}${file}`,
    );
    return pathname.startsWith(SourceImports.ROOT)
      ? pathname.slice(SourceImports.ROOT.length)
      : pathname;
  }

  /** Return the name of the route that the path belongs to, or undefined if it is outside routes/. */
  private static routeOf(path: string): string | undefined {
    return /^routes\/([^/]+)/.exec(path)?.[1];
  }

  /** Return each import as "file -> target". */
  private static describe(sourceImports: SourceImport[]): string[] {
    return sourceImports.map(({ file, target }) => `${file} -> ${target}`);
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

describe("#33 S3 Keep the routes independent", () => {
  it("#33 S3 never imports a route from another route or from shared/", () => {
    // Act
    const betweenRoutes = SourceImports.betweenRoutes();
    const fromSharedToRoutes = SourceImports.fromSharedToRoutes();
    const appTargets = SourceImports.targetsOf("App.tsx");
    const cssTargets = SourceImports.targetsOf("index.css");

    // Assert
    expect
      .soft(appTargets, "imports read in App.tsx")
      .toEqual(
        expect.arrayContaining(["routes/demo/DemoPage", "routes/home/HomePage"]),
      );
    expect
      .soft(cssTargets, "imports read in index.css")
      .toContain("tailwindcss");
    expect
      .soft(
        betweenRoutes,
        `routes that import another route: ${betweenRoutes.join(", ")}`,
      )
      .toEqual([]);
    expect
      .soft(
        fromSharedToRoutes,
        `files of shared/ that import a route: ${fromSharedToRoutes.join(", ")}`,
      )
      .toEqual([]);
  });
});

describe("#33 S4 Group the files of a route by what they are", () => {
  it("#33 S4 keeps only the page and the constants loose in a route, and the other files in the folder of their kind", () => {
    // Act
    const misplacedFiles = SourceFolder.misplacedRouteFiles();
    const wrongKinds = SourceFolder.wrongKindsInRouteFolders();

    // Assert
    expect
      .soft(
        misplacedFiles,
        `files outside components/, services/, utils/ and tests/ of their route: ${misplacedFiles.join(", ")}`,
      )
      .toEqual([]);
    expect
      .soft(
        wrongKinds,
        `files of the wrong kind for their folder: ${wrongKinds.join(", ")}`,
      )
      .toEqual([]);
  });
});
