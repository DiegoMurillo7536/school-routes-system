import { render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import App from "@/App";
import Island from "@/shared/drawings/Island";
import Person from "@/shared/drawings/Person";
import SpeechBubble from "@/shared/drawings/SpeechBubble";
import { AnimationContract } from "@/shared/tests/AnimationStyles.testSupport";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";

/** One piece that must be seen in a drawing. */
interface CastMember {
  name: string;
  /** The shared piece with its options. A person has no hands here, so that their arms are not compared. */
  piece: ReactElement;
  /** What its group in the drawing must also contain, as a CSS selector. */
  keeps?: string;
}

/** One drawing of the home page: its accessible name in Spanish and its cast, from back to front. */
interface DrawingExample {
  imageName: string;
  cast: CastMember[];
}

/** One row of the examples table: a scene of the home page and its drawings. */
interface SceneExample {
  scene: string;
  drawings: DrawingExample[];
}

/** The rows of the S4 examples table, with today's names and colors written out independently of the production constants. */
class SceneExamples {
  private static readonly PLACE = { x: 0, y: 0 };
  private static readonly ADULT = { ...SceneExamples.PLACE, trousersColor: "#18174F" };
  private static readonly CHILD = {
    ...SceneExamples.PLACE,
    figure: "child",
    trousersColor: "#1E3A8A",
  } as const;
  private static readonly LIGHT_BROWN = { skinColor: "#F1C27D", hairColor: "#7C4A1E" };
  private static readonly DEEP_BLACK = { skinColor: "#8D5524", hairColor: "#111827" };
  private static readonly MONITOR = {
    ...SceneExamples.ADULT,
    skinColor: "#E0AC69",
    hairColor: "#5B3A1A",
  };
  private static readonly ISLAND: CastMember = {
    name: "island",
    piece: (
      <Island {...SceneExamples.PLACE} sandColor="#F6D58E" grassColor="#6CBF73" tuftColor="#4CAF5E" />
    ),
  };

  static readonly ROWS: SceneExample[] = [
    {
      scene: "hero",
      drawings: [
        {
          imageName:
            "Una monitora de ruta y un niño esperan en el paradero mientras llega el bus escolar",
          cast: [
            {
              name: "child with a blue backpack",
              piece: (
                <Person {...SceneExamples.CHILD} skinColor="#F1C27D" hairColor="#111827" shirtColor="#F5B700" backpack={{ color: "#3C3AF1", side: "left" }} />
              ),
            },
            {
              name: "monitor with a bun who waves with only one arm",
              piece: <Person {...SceneExamples.MONITOR} shirtColor="#7C3AED" hairStyle="bun" />,
              // The sleeve and the hand are the first and the last shapes that move.
              keeps: `[${AnimationContract.MOVEMENT_ATTRIBUTE}="wave"] > path:first-child[stroke="#7C3AED"] + circle:last-child[fill="#E0AC69"]`,
            },
          ],
        },
      ],
    },
    {
      scene: "process",
      drawings: [
        {
          imageName: "Un grupo de tutores se registra en el sistema",
          cast: [
            SceneExamples.ISLAND,
            {
              name: "tutor in purple with long hair",
              piece: <Person {...SceneExamples.ADULT} {...SceneExamples.DEEP_BLACK} shirtColor="#7C3AED" hairStyle="long" />,
            },
            {
              name: "tutor in sky blue with a bun",
              piece: <Person {...SceneExamples.ADULT} {...SceneExamples.LIGHT_BROWN} shirtColor="#0EA5E9" hairStyle="bun" />,
            },
            {
              name: "monitor in blue",
              piece: <Person {...SceneExamples.MONITOR} shirtColor="#3C3AF1" />,
            },
          ],
        },
        {
          imageName: "Una monitora recoge a dos niños a la salida del colegio",
          cast: [
            SceneExamples.ISLAND,
            {
              name: "child with a red backpack",
              piece: (
                <Person {...SceneExamples.CHILD} {...SceneExamples.DEEP_BLACK} shirtColor="#F5B700" backpack={{ color: "#EF4444", side: "left" }} />
              ),
            },
            {
              name: "child with a blue backpack",
              piece: (
                <Person {...SceneExamples.CHILD} {...SceneExamples.LIGHT_BROWN} shirtColor="#10B981" backpack={{ color: "#3C3AF1", side: "right" }} />
              ),
            },
            {
              name: "monitor in purple with long hair",
              piece: <Person {...SceneExamples.MONITOR} shirtColor="#7C3AED" hairStyle="long" />,
            },
          ],
        },
        {
          imageName: "Un tutor marca la asistencia en una lista",
          cast: [
            SceneExamples.ISLAND,
            {
              name: "tutor in sky blue",
              piece: <Person {...SceneExamples.ADULT} skinColor="#C68642" hairColor="#111827" shirtColor="#0EA5E9" />,
            },
          ],
        },
        {
          imageName: "Un padre recibe en su teléfono una notificación del bus escolar",
          cast: [
            SceneExamples.ISLAND,
            {
              name: "father in green",
              piece: <Person {...SceneExamples.ADULT} {...SceneExamples.LIGHT_BROWN} shirtColor="#10B981" />,
            },
          ],
        },
        {
          imageName: "Un niño llega a casa y su madre lo recibe",
          cast: [
            SceneExamples.ISLAND,
            {
              name: "child with a blue backpack",
              piece: (
                <Person {...SceneExamples.CHILD} {...SceneExamples.DEEP_BLACK} shirtColor="#F5B700" backpack={{ color: "#3C3AF1", side: "left" }} />
              ),
            },
            {
              name: "mother in pink with long hair",
              piece: <Person {...SceneExamples.ADULT} {...SceneExamples.DEEP_BLACK} shirtColor="#EC4899" hairStyle="long" />,
            },
            {
              name: "arrival notification with a thinner border and smaller corners",
              piece: (
                <SpeechBubble {...SceneExamples.PLACE} width={64} height={30} color="#16A34A" outlined cornerRadius={12} borderWidth={2} />
              ),
              keeps: 'rect[rx="12"][stroke-width="2"]',
            },
          ],
        },
      ],
    },
    {
      scene: "assistant",
      drawings: [
        {
          imageName:
            "Un asistente robot sonriente responde las preguntas de un padre, una monitora y un administrador de rutas",
          cast: [
            {
              name: "father in green",
              piece: <Person {...SceneExamples.ADULT} {...SceneExamples.LIGHT_BROWN} shirtColor="#10B981" />,
            },
            {
              name: "monitor with a bun",
              piece: <Person {...SceneExamples.MONITOR} shirtColor="#7C3AED" hairStyle="bun" />,
            },
            {
              name: "administrator in sky blue",
              piece: <Person {...SceneExamples.ADULT} {...SceneExamples.DEEP_BLACK} shirtColor="#0EA5E9" />,
            },
            {
              name: "question bubble",
              piece: <SpeechBubble {...SceneExamples.PLACE} width={76} height={46} color="#3C3AF1" outlined />,
            },
            {
              name: "typing bubble",
              piece: <SpeechBubble {...SceneExamples.PLACE} width={78} height={42} color="#3C3AF1" />,
            },
            {
              name: "answered bubble",
              piece: <SpeechBubble {...SceneExamples.PLACE} width={58} height={42} color="#15803D" outlined />,
            },
          ],
        },
      ],
    },
  ];
}

/** Finds the shared pieces that a drawing is built from. */
class SharedPieces {
  /** Return the names of the cast members seen in the drawing, once per group that shows them, from back to front. */
  static seenIn({ imageName, cast }: DrawingExample): string[] {
    const groups = [...screen.getByRole("img", { name: imageName }).querySelectorAll("g")];
    const members = cast.map((member) => ({
      ...member,
      shapes: SharedPieces.shapesAlone(member.piece),
    }));
    return groups.flatMap((group) =>
      members
        .filter(({ shapes, keeps }) => SharedPieces.shows(group, shapes, keeps))
        .map(({ name }) => name),
    );
  }

  /** Return every shape of a piece drawn alone, relative to its own group. */
  private static shapesAlone(piece: ReactElement): string[] {
    const { container, unmount } = render(<svg>{piece}</svg>);
    const shapes = SharedPieces.shapesOf(container.querySelector("g")!);
    unmount();
    return shapes;
  }

  /** Say whether the group itself has all those shapes, and what it must keep. */
  private static shows(group: Element, shapes: string[], keeps?: string): boolean {
    const ownShapes = SharedPieces.shapesOf(group);
    return (
      shapes.every((shape) => ownShapes.includes(shape)) &&
      (keeps === undefined || group.querySelector(keeps) !== null)
    );
  }

  /** Return what is directly inside the group, as it is written there. */
  private static shapesOf(group: Element): string[] {
    return [...group.children].map((shape) => shape.outerHTML);
  }
}

describe("#39 S4 Build today's scenes with the shared pieces", () => {
  afterEach(() => {
    BrowserFake.reset();
    document.documentElement.removeAttribute("lang");
  });

  it.each(SceneExamples.ROWS)(
    "#39 S4 builds the $scene scene with the shared people, islands and speech bubbles, in today's colors",
    ({ drawings }) => {
      // Arrange
      BrowserFake.prefer("es");
      BrowserFake.openPath("/");

      // Act
      render(<App />);

      // Assert
      expect(
        drawings.map((drawing) => ({
          drawing: drawing.imageName,
          sharedPieces: SharedPieces.seenIn(drawing),
        })),
      ).toEqual(
        drawings.map(({ imageName, cast }) => ({
          drawing: imageName,
          sharedPieces: cast.map(({ name }) => name),
        })),
      );
    },
  );
});
