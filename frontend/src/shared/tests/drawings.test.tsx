import { fireEvent, render, screen, within } from "@testing-library/react";
import { Component, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";
import App from "@/App";
import Bus from "@/shared/drawings/Bus";
import { DrawingPalette } from "@/shared/drawings/constants";
import Island from "@/shared/drawings/Island";
import Person from "@/shared/drawings/Person";
import SpeechBubble from "@/shared/drawings/SpeechBubble";
import { AnimationContract, AnimationStyles } from "@/shared/tests/AnimationStyles.testSupport";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";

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

/** The options of a person, without their place in the scene. */
type PersonOptions = Omit<ComponentProps<typeof Person>, keyof Placement>;

/** One row of the examples table: something a person holds or wears, and how it must be drawn. */
interface OutfitExample {
  outfit: string;
  options: PersonOptions;
  /** Someone with the same colors and another outfit, who must look different. */
  neighbor: PersonOptions;
  /** The colors to compare, from the back of the drawing to the front. */
  backToFront: string[];
  /** The least shapes in the hair color: one is the hair that everybody has. */
  leastHairShapes: number;
}

/** The rows of the S2 examples table: all that the people of the site hold and wear. */
class OutfitExamples {
  private static readonly SKIN = "#c30001";
  static readonly HAIR = "#c30002";
  private static readonly SHIRT = "#c30003";
  private static readonly VEST = "#c30005";
  private static readonly PHONE = "#c30006";
  private static readonly BACKPACK = "#c30007";

  private static readonly PERSON: PersonOptions = {
    skinColor: OutfitExamples.SKIN,
    hairColor: OutfitExamples.HAIR,
    shirtColor: OutfitExamples.SHIRT,
    trousersColor: "#c30004",
    leftHand: [-14, -22],
    rightHand: [14, -22],
  };
  private static readonly BUN: PersonOptions = { ...OutfitExamples.PERSON, hairStyle: "bun" };
  private static readonly LONG_HAIR: PersonOptions = { ...OutfitExamples.PERSON, hairStyle: "long" };
  private static readonly LEFT_BACKPACK: PersonOptions = {
    ...OutfitExamples.PERSON,
    figure: "child",
    backpack: { color: OutfitExamples.BACKPACK, side: "left" },
  };
  private static readonly RIGHT_BACKPACK: PersonOptions = {
    ...OutfitExamples.PERSON,
    figure: "child",
    backpack: { color: OutfitExamples.BACKPACK, side: "right" },
  };

  static readonly ROWS: OutfitExample[] = [
    {
      outfit: "a phone in one hand and a safety vest",
      options: {
        ...OutfitExamples.PERSON,
        holding: <rect x={11} y={-32} width={6} height={10} fill={OutfitExamples.PHONE} />,
        wearing: <rect x={-9} y={-46} width={18} height={28} fill={OutfitExamples.VEST} />,
      },
      neighbor: OutfitExamples.PERSON,
      backToFront: [
        OutfitExamples.SHIRT,
        OutfitExamples.VEST,
        OutfitExamples.SKIN,
        DrawingPalette.INK,
        OutfitExamples.PHONE,
      ],
      leastHairShapes: 1,
    },
    {
      outfit: "a bun",
      options: OutfitExamples.BUN,
      neighbor: OutfitExamples.LONG_HAIR,
      backToFront: [OutfitExamples.SHIRT, OutfitExamples.SKIN, OutfitExamples.HAIR],
      leastHairShapes: 2,
    },
    {
      outfit: "long hair",
      options: OutfitExamples.LONG_HAIR,
      neighbor: OutfitExamples.BUN,
      backToFront: [OutfitExamples.SHIRT, OutfitExamples.SKIN, OutfitExamples.HAIR],
      leastHairShapes: 2,
    },
    {
      outfit: "a backpack on the left",
      options: OutfitExamples.LEFT_BACKPACK,
      neighbor: OutfitExamples.RIGHT_BACKPACK,
      backToFront: [OutfitExamples.BACKPACK, OutfitExamples.SHIRT, OutfitExamples.SKIN],
      leastHairShapes: 1,
    },
    {
      outfit: "a backpack on the right",
      options: OutfitExamples.RIGHT_BACKPACK,
      neighbor: OutfitExamples.LEFT_BACKPACK,
      backToFront: [OutfitExamples.BACKPACK, OutfitExamples.SHIRT, OutfitExamples.SKIN],
      leastHairShapes: 1,
    },
  ];
}

/** Reads the colors of a piece in the order they are painted, where the later ones cover the earlier ones. */
class PaintOrder {
  /** Return the color of every painted shape inside the piece, from back to front. */
  static of(piece: Element): string[] {
    return [...piece.querySelectorAll("[fill], [stroke]")].flatMap((shape) =>
      ["fill", "stroke"]
        .map((attribute) => shape.getAttribute(attribute))
        .filter((color): color is string => color !== null && color !== "none"),
    );
  }

  /** Return which of the given colors are in the piece, sorted by the last shape painted with each: the shirt after its sleeves, the face after the hands. */
  static lastOfEach(piece: Element, colors: string[]): string[] {
    const painted = PaintOrder.of(piece);
    return colors
      .filter((color) => painted.includes(color))
      .sort((one, other) => painted.lastIndexOf(one) - painted.lastIndexOf(other));
  }
}

describe("#39 S2 Move a person with what they hold and wear", () => {
  it.each(OutfitExamples.ROWS)(
    "#39 S2 moves a person with $outfit, all together",
    ({ options, neighbor, backToFront, leastHairShapes }) => {
      // Arrange
      const start = { x: 40, y: 90, scale: 2 };
      const end = { x: 210, y: 130, scale: 2 };
      /** Return the scene with the person at the given place, next to a neighbor who stays still. */
      const sceneAt = (placement: Placement) => (
        <BeachScene>
          <Person {...placement} {...options} />
          <Person {...start} {...neighbor} />
        </BeachScene>
      );
      const { rerender } = render(sceneAt(start));
      const scene = screen.getByTestId(BeachScene.SCENE_ID);
      const shapesAtStart = scene.children[0].innerHTML;

      // Act
      rerender(sceneAt(end));

      // Assert
      const [person, stillNeighbor] = scene.children;
      expect(scene.children, "the groups of the scene: one per person").toHaveLength(2);
      expect(DrawnTransform.of(person)).toEqual({ x: end.x, y: end.y, scaleX: 2, scaleY: 2 });
      expect(person.innerHTML, "the shapes relative to the person").toBe(shapesAtStart);
      expect(
        PaintOrder.lastOfEach(person, backToFront),
        "colors inside the person's group, from back to front",
      ).toEqual(backToFront);
      expect(
        PaintOrder.of(person).filter((color) => color === OutfitExamples.HAIR).length,
        "shapes in the hair color",
      ).toBeGreaterThanOrEqual(leastHairShapes);
      expect(person.innerHTML, "the shapes of another outfit").not.toBe(stillNeighbor.innerHTML);
    },
  );
});

/** The two pages with a bus in Spanish: their address, the name of the drawing that has the bus and the text of its sign, written out independently of the production constants. */
class ExpectedBusPages {
  static readonly HOME = {
    path: "/",
    drawing:
      "Una monitora de ruta y un niño esperan en el paradero mientras llega el bus escolar",
    sign: "ESCOLAR",
  };
  static readonly DEMO = {
    path: "/demo",
    drawing: 'Bus escolar con el nombre "Rutas del Valle" pintado',
    sign: "Rutas del Valle",
  };
  static readonly COMPANY_NAME_FIELD = "Nombre de la empresa";
}

/** Opens the pages of the site and reads the bus that each one shows. */
class SiteBus {
  private static readonly SHAPES = "path, rect, circle, ellipse";

  /** Open the page at that address, as a visitor who types it and prefers Spanish does. */
  static openPage(path: string) {
    BrowserFake.leavePage();
    BrowserFake.prefer("es");
    BrowserFake.openPath(path);
    render(<App />);
  }

  /** Return what can be seen of the bus with that sign in the drawing with that name: the group right around its sign. */
  static in({ drawing, sign }: { drawing: string; sign: string }) {
    const signText = within(screen.getByRole("img", { name: drawing })).getByText(sign);
    const bus = signText.closest("g")!;
    const { text, facesLeft, mirroredText } = PieceSnapshot.of(bus);
    return {
      /** Every shape as it is written in the bus, without the groups that place or mirror it. */
      shapes: [...bus.querySelectorAll(SiteBus.SHAPES)].map((shape) => shape.outerHTML),
      look: {
        sign: text,
        facesLeft,
        mirroredText,
        drivesIn: SiteBus.drivesIn(bus),
        wheelMovements: SiteBus.wheelMovements(bus),
      },
    };
  }

  /** Say whether the bus is inside a part that plays the drive-in movement. */
  private static drivesIn(bus: Element): boolean {
    const movement = "drive-in";
    const part = bus.closest(`[${AnimationContract.MOVEMENT_ATTRIBUTE}="${movement}"]`);
    return part !== null && AnimationStyles.keyframesPlayedBy(part, movement).length > 0;
  }

  /** Return the keyframes that each wheel of the bus plays: none in a wheel that is still. */
  private static wheelMovements(bus: Element): string[][] {
    const movement = "turn";
    const wheels = bus.querySelectorAll(`[${AnimationContract.MOVEMENT_ATTRIBUTE}="${movement}"]`);
    return [...wheels].map((wheel) => AnimationStyles.keyframesPlayedBy(wheel, movement));
  }
}

describe("#39 S3 Use one bus on the whole site", () => {
  afterEach(() => {
    BrowserFake.reset();
    document.documentElement.removeAttribute("lang");
  });

  it("#39 S3 shows the same bus on the home page, where it drives in with its own sign, and in the demo, where it is still and has the name of the company", () => {
    // Arrange
    const { HOME, DEMO, COMPANY_NAME_FIELD } = ExpectedBusPages;

    // Act
    SiteBus.openPage(HOME.path);
    const homeBus = SiteBus.in(HOME);
    SiteBus.openPage(DEMO.path);
    fireEvent.change(screen.getByLabelText(COMPANY_NAME_FIELD), {
      target: { value: DEMO.sign },
    });
    const demoBus = SiteBus.in(DEMO);

    // Assert
    expect(homeBus.shapes, "the shapes of the home bus, against those of the demo bus").toEqual(
      demoBus.shapes,
    );
    expect(homeBus.look, "the home bus").toEqual({
      sign: HOME.sign,
      facesLeft: true,
      mirroredText: false,
      drivesIn: true,
      wheelMovements: [["movement-turn"], ["movement-turn"]],
    });
    expect(demoBus.look, "the demo bus").toEqual({
      sign: DEMO.sign,
      facesLeft: false,
      mirroredText: false,
      drivesIn: false,
      wheelMovements: [[], []],
    });
  });
});
