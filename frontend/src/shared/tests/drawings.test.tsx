import { render, screen } from "@testing-library/react";
import { Component, type ReactElement, type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import Bus from "@/shared/drawings/Bus";
import Island from "@/shared/drawings/Island";
import Person from "@/shared/drawings/Person";
import SpeechBubble from "@/shared/drawings/SpeechBubble";

/** Where a piece is placed in its scene, and how big it is. */
interface Placement {
  x: number;
  y: number;
  scale: number;
}

/** One use of a piece: where it goes, the piece with its own options, and what these must show. */
interface PieceUse {
  placement: Placement;
  /** Return the piece with its options, at the given place. */
  draw: (placement: Placement) => ReactElement;
  /** The colors and sizes it was given, each after the attribute that shows it. */
  options: string[];
  /** The text that can be read in it. */
  text: string;
  /** Whether its shapes are mirrored to face left. */
  facesLeft: boolean;
}

/** One row of the examples table: a piece and two different uses of it. */
interface PieceExample {
  piece: string;
  uses: [PieceUse, PieceUse];
}

/** The rows of the S1 examples table: each ready-made piece, used twice with different options. */
class PieceExamples {
  private static readonly FIRST_PLACE = { x: 40, y: 90, scale: 2 };
  private static readonly SECOND_PLACE = { x: 210, y: 130, scale: 0.5 };

  static readonly ROWS: PieceExample[] = [
    {
      piece: "person",
      uses: [
        {
          placement: PieceExamples.FIRST_PLACE,
          /** Return an adult with their own colors. */
          draw: (placement) => (
            <Person
              {...placement}
              skinColor="#a10001"
              hairColor="#a10002"
              shirtColor="#a10003"
              trousersColor="#a10004"
              leftHand={[-14, -22]}
              rightHand={[14, -22]}
            />
          ),
          options: ["fill #a10001", "fill #a10002", "fill #a10003", "fill #a10004"],
          text: "",
          facesLeft: false,
        },
        {
          placement: PieceExamples.SECOND_PLACE,
          /** Return a child with other colors. */
          draw: (placement) => (
            <Person
              {...placement}
              figure="child"
              skinColor="#b20001"
              hairColor="#b20002"
              shirtColor="#b20003"
              trousersColor="#b20004"
              leftHand={[-11, -26]}
              rightHand={[11, -26]}
            />
          ),
          options: ["fill #b20001", "fill #b20002", "fill #b20003", "fill #b20004"],
          text: "",
          facesLeft: false,
        },
      ],
    },
    {
      piece: "bus",
      uses: [
        {
          placement: PieceExamples.FIRST_PLACE,
          /** Return a bus that faces right, as it does by default. */
          draw: (placement) => (
            <Bus {...placement} sign="North Route" signFontSize={40} />
          ),
          options: ["font-size 40"],
          text: "North Route",
          facesLeft: false,
        },
        {
          placement: PieceExamples.SECOND_PLACE,
          /** Return a bus that faces left, with another sign. */
          draw: (placement) => (
            <Bus {...placement} sign="South Route" signFontSize={30} facing="left" />
          ),
          options: ["font-size 30"],
          text: "South Route",
          facesLeft: true,
        },
      ],
    },
    {
      piece: "island",
      uses: [
        {
          placement: PieceExamples.FIRST_PLACE,
          /** Return an island with its own colors and something on top. */
          draw: (placement) => (
            <Island {...placement} sandColor="#a10001" grassColor="#a10002" tuftColor="#a10003">
              <text>Palm</text>
            </Island>
          ),
          options: ["fill #a10001", "fill #a10002", "stroke #a10003"],
          text: "Palm",
          facesLeft: false,
        },
        {
          placement: PieceExamples.SECOND_PLACE,
          /** Return an island with other colors and something else on top. */
          draw: (placement) => (
            <Island {...placement} sandColor="#b20001" grassColor="#b20002" tuftColor="#b20003">
              <text>Lighthouse</text>
            </Island>
          ),
          options: ["fill #b20001", "fill #b20002", "stroke #b20003"],
          text: "Lighthouse",
          facesLeft: false,
        },
      ],
    },
    {
      piece: "speech bubble",
      uses: [
        {
          placement: PieceExamples.FIRST_PLACE,
          /** Return an outlined bubble. */
          draw: (placement) => (
            <SpeechBubble {...placement} width={76} height={46} color="#a10001" outlined>
              <text>Hello</text>
            </SpeechBubble>
          ),
          options: ["stroke #a10001", "width 76", "height 46"],
          text: "Hello",
          facesLeft: false,
        },
        {
          placement: PieceExamples.SECOND_PLACE,
          /** Return a bubble filled with its color, as it is by default. */
          draw: (placement) => (
            <SpeechBubble {...placement} width={58} height={42} color="#b20001">
              <text>Goodbye</text>
            </SpeechBubble>
          ),
          options: ["fill #b20001", "width 58", "height 42"],
          text: "Goodbye",
          facesLeft: false,
        },
      ],
    },
  ];
}

/** The props of BeachScene: the pieces drawn in it. */
interface BeachSceneProps {
  children: ReactNode;
}

/** A made-up scene that is not on any page and has no shapes of its own. */
class BeachScene extends Component<BeachSceneProps> {
  static readonly SCENE_ID = "beach";

  /** Render the pieces directly inside the scene's drawing. */
  render() {
    return (
      <svg data-testid={BeachScene.SCENE_ID} viewBox="0 0 400 200">
        {this.props.children}
      </svg>
    );
  }
}

/** Reads the transform attributes of a drawing, because jsdom has no layout. */
class DrawnTransform {
  /** Matches each translate() or scale() with its one or two numbers. */
  private static readonly STEP =
    /(translate|scale)\(\s*([-\d.]+)(?:[\s,]+([-\d.]+))?\s*\)/g;

  /** Return where the element's own transform places it, and its horizontal and vertical scale. */
  static of(element: Element) {
    const placed = { x: 0, y: 0, scaleX: 1, scaleY: 1 };
    const transform = element.getAttribute("transform") ?? "";
    for (const [, name, first, second] of transform.matchAll(
      DrawnTransform.STEP,
    )) {
      if (name === "translate") {
        placed.x += placed.scaleX * Number(first);
        placed.y += placed.scaleY * Number(second ?? 0);
      } else {
        placed.scaleX *= Number(first);
        placed.scaleY *= Number(second ?? first);
      }
    }
    return placed;
  }

  /** Say whether the element is seen mirrored, after its own transform and those of all the groups around it. */
  static isMirrored(element: Element): boolean {
    let direction = 1;
    for (
      let current: Element | null = element;
      current !== null;
      current = current.parentElement
    ) {
      direction *= Math.sign(DrawnTransform.of(current).scaleX);
    }
    return direction < 0;
  }
}

/** Reads what can be seen of one piece of a scene. */
class PieceSnapshot {
  private static readonly SHAPES = "path, rect, circle, ellipse";
  /** The attributes that show the colors and sizes given to a piece. */
  private static readonly OPTION_ATTRIBUTES = [
    "fill",
    "stroke",
    "width",
    "height",
    "font-size",
  ];

  /** Return the tag of the piece, its place, its text and whether its shapes or its text are mirrored. */
  static of(piece: Element) {
    const { x, y, scaleX, scaleY } = DrawnTransform.of(piece);
    return {
      tag: piece.tagName,
      x,
      y,
      width: Math.abs(scaleX),
      height: scaleY,
      text: piece.textContent,
      facesLeft: PieceSnapshot.anyMirrored(piece, PieceSnapshot.SHAPES),
      mirroredText: PieceSnapshot.anyMirrored(piece, "text"),
    };
  }

  /** Return what the snapshot of a piece must be for the given use of it. */
  static expectedFor({ placement, text, facesLeft }: PieceUse) {
    const { x, y, scale } = placement;
    return {
      tag: "g",
      x,
      y,
      width: scale,
      height: scale,
      text,
      facesLeft,
      mirroredText: false,
    };
  }

  /** Return every color and size inside the piece, each after the attribute that shows it, such as "fill #ffffff". */
  static optionsOf(piece: Element): string[] {
    return PieceSnapshot.OPTION_ATTRIBUTES.flatMap((attribute) =>
      [...piece.querySelectorAll(`[${attribute}]`)].map(
        (shape) => `${attribute} ${shape.getAttribute(attribute)}`,
      ),
    );
  }

  /** Say whether any element of the piece that matches the selector is seen mirrored. */
  private static anyMirrored(piece: Element, selector: string): boolean {
    return [...piece.querySelectorAll(selector)].some((element) =>
      DrawnTransform.isMirrored(element),
    );
  }
}

describe("#39 S1 Draw a scene with ready-made pieces", () => {
  it.each(PieceExamples.ROWS)(
    "#39 S1 draws the $piece piece twice in a new scene, each with its own position, size and options",
    ({ uses }) => {
      // Arrange
      const [first, second] = uses;

      // Act
      render(
        <BeachScene>
          {first.draw(first.placement)}
          {second.draw(second.placement)}
        </BeachScene>,
      );

      // Assert
      const pieces = [...screen.getByTestId(BeachScene.SCENE_ID).children];
      expect(pieces.map((piece) => PieceSnapshot.of(piece))).toEqual(
        uses.map((use) => PieceSnapshot.expectedFor(use)),
      );
      const [firstOptions, secondOptions] = pieces.map((piece) =>
        PieceSnapshot.optionsOf(piece),
      );
      expect(firstOptions).toEqual(expect.arrayContaining(first.options));
      expect(secondOptions).toEqual(expect.arrayContaining(second.options));
      expect(
        firstOptions.filter((option) => second.options.includes(option)),
        "options of the second piece in the first one",
      ).toEqual([]);
      expect(
        secondOptions.filter((option) => first.options.includes(option)),
        "options of the first piece in the second one",
      ).toEqual([]);
    },
  );
});
