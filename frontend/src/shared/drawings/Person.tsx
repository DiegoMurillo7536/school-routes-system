import { Component, type ComponentProps } from "react";
import { Arm, Face, GroundShadow, Legs } from "@/shared/drawings/PersonParts";
import PlacedPiece, { type PlacementProps } from "@/shared/drawings/PlacedPiece";

/** A point relative to the person, in their own units. */
type Point = readonly [number, number];

/** The shapes of a figure around the center of its shadow, without the colors and hands of each person. */
interface FigureShapes {
  shadow: Pick<ComponentProps<typeof GroundShadow>, "rx" | "ry">;
  legs: Omit<ComponentProps<typeof Legs>, "color">;
  /** How far each shoulder is from the middle of the body. */
  shoulderX: number;
  arm: Pick<ComponentProps<typeof Arm>, "fromY" | "thickness" | "handRadius">;
  shirt: { x: number; y: number; width: number; height: number; rx: number };
  face: Omit<ComponentProps<typeof Face>, "skinColor" | "hairColor" | "children">;
}

/** The props of Person: where they stand, their figure, their colors and where each hand is. */
interface PersonProps extends PlacementProps {
  /** The proportions of the body: "adult" by default. */
  figure?: "adult" | "child";
  skinColor: string;
  hairColor: string;
  shirtColor: string;
  trousersColor: string;
  /** Where the hand on the left of the drawing is; without it, that arm is not drawn. */
  leftHand?: Point;
  /** Where the hand on the right of the drawing is; without it, that arm is not drawn. */
  rightHand?: Point;
}

/**
 * A standing person to place in any scene. Their x and y are the point of the ground where they
 * stand: the center of their shadow. At scale 1, the head of an adult has a radius of 12 and that
 * of a child, 9.
 *
 * @example
 * <svg viewBox="0 0 200 120">
 *   <Person
 *     x={100} y={110} scale={1.5}
 *     skinColor="#E8B58F" hairColor="#3B2A20" shirtColor="#2563EB" trousersColor="#1E293B"
 *     rightHand={[14, -22]}
 *   />
 * </svg>
 */
export default class Person extends Component<PersonProps> {
  private static readonly ADULT: FigureShapes = {
    shadow: { rx: 15, ry: 3 },
    legs: { xs: [-8, 2], y: -21, width: 6, height: 20, rx: 3 },
    shoulderX: 9,
    arm: { fromY: -43, thickness: 6, handRadius: 3.2 },
    shirt: { x: -12, y: -49, width: 24, height: 34, rx: 11 },
    face: {
      headX: 0, headY: -61, headRadius: 12,
      hairPath: "M-12 -61.5 A12 12 0 0 1 12 -61.5 Q5.4 -67.6 0 -66.4 Q-5.4 -67.6 -12 -61.5Z",
      eyeXs: [-4.2, 4.2], eyeY: -59.2, eyeRadius: 1.5,
      cheekXs: [-7.2, 7.2], cheekY: -55.5, cheekRadius: 2.3,
      smilePath: "M-2.8 -55.4 Q0 -52.4 2.8 -55.4", smileWidth: 1.2,
    },
  };

  /** A child has a bigger head for their body than an adult. */
  private static readonly CHILD: FigureShapes = {
    shadow: { rx: 10.4, ry: 2.3 },
    legs: { xs: [-5.7, 1], y: -11.5, width: 4.8, height: 10.4, rx: 2.4 },
    shoulderX: 5.7,
    arm: { fromY: -23.8, thickness: 4.3, handRadius: 2.5 },
    shirt: { x: -8.5, y: -28.5, width: 17.1, height: 19, rx: 7.6 },
    face: {
      headX: 0, headY: -36.2, headRadius: 9,
      hairPath: "M-9 -36.6 A9 9 0 0 1 9 -36.6 Q4.1 -41.1 0 -40.2 Q-4.1 -41.1 -9 -36.6Z",
      eyeXs: [-2.8, 2.8], eyeY: -34.7, eyeRadius: 1.2,
      cheekXs: [-4.8, 4.8], cheekY: -31.9, cheekRadius: 1.6,
      smilePath: "M-2.2 -31.8 Q0 -29.5 2.2 -31.8", smileWidth: 0.9,
    },
  };

  /** Render the shadow, the legs, the arms and the shirt of the person's figure, then the face on top. */
  render() {
    const {
      x, y, scale, figure = "adult",
      skinColor, hairColor, shirtColor, trousersColor, leftHand, rightHand,
    } = this.props;
    const { shadow, legs, shoulderX, arm, shirt, face } =
      figure === "adult" ? Person.ADULT : Person.CHILD;
    const armStyle = { ...arm, sleeveColor: shirtColor, skinColor };
    return (
      <PlacedPiece x={x} y={y} scale={scale}>
        <GroundShadow cx={0} cy={0} {...shadow} />
        <Legs {...legs} color={trousersColor} />
        {leftHand && <Arm {...armStyle} fromX={-shoulderX} toX={leftHand[0]} toY={leftHand[1]} />}
        {rightHand && <Arm {...armStyle} fromX={shoulderX} toX={rightHand[0]} toY={rightHand[1]} />}
        <rect {...shirt} fill={shirtColor} />
        <Face {...face} skinColor={skinColor} hairColor={hairColor} />
      </PlacedPiece>
    );
  }
}
