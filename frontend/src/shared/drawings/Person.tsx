import { Component, type ComponentProps, type ReactNode } from "react";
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
  /** The bun on the right of the head. */
  bun: { cx: number; cy: number; r: number };
  /** The two strands of long hair: the left edge of each and their shared size. */
  strands: { xs: readonly [number, number]; y: number; width: number; height: number; rx: number };
  /** The backpack: its left edge on each side of the drawing and its size. */
  backpack: {
    xs: Record<Backpack["side"], number>;
    y: number;
    width: number;
    height: number;
    rx: number;
  };
}

/** A backpack: its color and the side of the drawing where it shows behind the body. */
interface Backpack {
  color: string;
  side: "left" | "right";
}

/** The props of Person: where they stand, their figure, their colors, where each hand is and what they hold and wear. */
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
  /** The hair around the face: "short" by default, "bun" on the right of the drawing or "long". */
  hairStyle?: "short" | "bun" | "long";
  /** The backpack on their back, behind the arms and the shirt; without it, they carry none. */
  backpack?: Backpack;
  /** Clothes over the shirt and under the face, such as a safety vest, drawn relative to the person in their own units. */
  wearing?: ReactNode;
  /** What they have in their hands, such as a phone, drawn over everything, relative to the person in their own units. */
  holding?: ReactNode;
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
 *     rightHand={[14, -22]} hairStyle="bun"
 *     wearing={<rect x={-9} y={-46} width={18} height={28} rx={8} fill="#F97316" />}
 *     holding={<rect x={11} y={-32} width={6} height={10} rx={2} fill="#18174F" />}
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
    bun: { cx: 9, cy: -71.8, r: 5.04 },
    strands: { xs: [-13.2, 8.2], y: -63, width: 5, height: 18, rx: 2.5 },
    backpack: { xs: { left: -18.7, right: 8 }, y: -45.8, width: 10.7, height: 25.4, rx: 4.6 },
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
    bun: { cx: 6.8, cy: -44.3, r: 3.8 },
    strands: { xs: [-9.9, 6.1], y: -37.7, width: 3.8, height: 13.5, rx: 1.9 },
    backpack: { xs: { left: -13.3, right: 5.7 }, y: -26.7, width: 7.6, height: 14.2, rx: 3.3 },
  };

  /** Render what the hair style adds to the hair cap: a bun, two long strands or nothing. */
  private renderHairStyle({ bun, strands: { xs, ...strand } }: FigureShapes) {
    const { hairStyle = "short", hairColor } = this.props;
    switch (hairStyle) {
      case "bun":
        return <circle {...bun} fill={hairColor} />;
      case "long":
        return xs.map((x) => <rect key={x} x={x} {...strand} fill={hairColor} />);
      case "short":
        return null;
    }
  }

  /** Render the backpack on its side of the body, if they carry one. */
  private renderBackpack({ backpack: { xs, ...shape } }: FigureShapes) {
    const { backpack } = this.props;
    return backpack && <rect x={xs[backpack.side]} {...shape} fill={backpack.color} />;
  }

  /** Render the person from back to front: shadow, legs, backpack, arms, shirt, what they wear, face and what they hold. */
  render() {
    const {
      x, y, scale, figure = "adult",
      skinColor, hairColor, shirtColor, trousersColor, leftHand, rightHand,
      wearing, holding,
    } = this.props;
    const shapes = figure === "adult" ? Person.ADULT : Person.CHILD;
    const { shadow, legs, shoulderX, arm, shirt, face } = shapes;
    const armStyle = { ...arm, sleeveColor: shirtColor, skinColor };
    return (
      <PlacedPiece x={x} y={y} scale={scale}>
        <GroundShadow cx={0} cy={0} {...shadow} />
        <Legs {...legs} color={trousersColor} />
        {this.renderBackpack(shapes)}
        {leftHand && <Arm {...armStyle} fromX={-shoulderX} toX={leftHand[0]} toY={leftHand[1]} />}
        {rightHand && <Arm {...armStyle} fromX={shoulderX} toX={rightHand[0]} toY={rightHand[1]} />}
        <rect {...shirt} fill={shirtColor} />
        {wearing}
        <Face {...face} skinColor={skinColor} hairColor={hairColor}>
          {this.renderHairStyle(shapes)}
        </Face>
        {holding}
      </PlacedPiece>
    );
  }
}
