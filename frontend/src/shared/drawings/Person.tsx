import { Component, type ReactNode } from "react";
import type { MovementProps } from "@/shared/animations/Animation";
import { type FigureShapes, PersonFigures } from "@/shared/drawings/PersonFigures";
import { Arm, Face, GroundShadow, Legs } from "@/shared/drawings/PersonParts";
import PlacedPiece, { type PlacementProps } from "@/shared/drawings/PlacedPiece";

/** A point relative to the person, in their own units. */
type Point = readonly [number, number];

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
  /** How the arm on the left of the drawing moves, such as Animation.wave(); without it, that arm is still. */
  leftArmMovement?: MovementProps;
  /** How the arm on the right of the drawing moves, such as Animation.wave(); without it, that arm is still. */
  rightArmMovement?: MovementProps;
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

  /** Render the arm from a shoulder to its hand, if it has one, in its own group only when it moves. */
  private renderArm({ arm }: FigureShapes, shoulderX: number, hand?: Point, movement?: MovementProps) {
    const { shirtColor, skinColor } = this.props;
    if (!hand) return null;
    const drawing = (
      <Arm {...arm} fromX={shoulderX} toX={hand[0]} toY={hand[1]} sleeveColor={shirtColor} skinColor={skinColor} />
    );
    return movement ? <g {...movement}>{drawing}</g> : drawing;
  }

  /** Render the person from back to front: shadow, legs, backpack, arms, shirt, what they wear, face and what they hold. */
  render() {
    const {
      x, y, scale, figure = "adult",
      skinColor, hairColor, shirtColor, trousersColor, leftHand, rightHand,
      leftArmMovement, rightArmMovement, wearing, holding,
    } = this.props;
    const shapes = figure === "adult" ? PersonFigures.ADULT : PersonFigures.CHILD;
    const { shadow, legs, shoulderX, shirt, face } = shapes;
    return (
      <PlacedPiece x={x} y={y} scale={scale}>
        <GroundShadow cx={0} cy={0} {...shadow} />
        <Legs {...legs} color={trousersColor} />
        {this.renderBackpack(shapes)}
        {this.renderArm(shapes, -shoulderX, leftHand, leftArmMovement)}
        {this.renderArm(shapes, shoulderX, rightHand, rightArmMovement)}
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
