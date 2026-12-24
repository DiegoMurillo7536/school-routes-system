import { Component } from "react";
import PlacedPiece, { type PlacementProps } from "@/shared/drawings/PlacedPiece";
import { Arm, Face, GroundShadow, Legs } from "@/shared/drawings/StorybookParts";

/** A point relative to the person, in their own units. */
type Point = readonly [number, number];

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
 */
export default class Person extends Component<PersonProps> {
  /** Render an adult: the shadow, the legs, the arms and the shirt, then the face on top. */
  private renderAdult() {
    const { skinColor, hairColor, shirtColor, trousersColor, leftHand, rightHand } = this.props;
    const arm = { fromY: -43, thickness: 6, sleeveColor: shirtColor, handRadius: 3.2, skinColor };
    return (
      <>
        <GroundShadow cx={0} cy={0} rx={15} ry={3} />
        <Legs xs={[-8, 2]} y={-21} width={6} height={20} rx={3} color={trousersColor} />
        {leftHand && <Arm {...arm} fromX={-9} toX={leftHand[0]} toY={leftHand[1]} />}
        {rightHand && <Arm {...arm} fromX={9} toX={rightHand[0]} toY={rightHand[1]} />}
        <rect x="-12" y="-49" width="24" height="34" rx="11" fill={shirtColor} />
        <Face
          headX={0} headY={-61} headRadius={12} skinColor={skinColor}
          hairPath="M-12 -61.5 A12 12 0 0 1 12 -61.5 Q5.4 -67.6 0 -66.4 Q-5.4 -67.6 -12 -61.5Z"
          hairColor={hairColor}
          eyeXs={[-4.2, 4.2]} eyeY={-59.2} eyeRadius={1.5}
          cheekXs={[-7.2, 7.2]} cheekY={-55.5} cheekRadius={2.3}
          smilePath="M-2.8 -55.4 Q0 -52.4 2.8 -55.4" smileWidth={1.2}
        />
      </>
    );
  }

  /** Render a child, with a bigger head for their body, in the same order as an adult. */
  private renderChild() {
    const { skinColor, hairColor, shirtColor, trousersColor, leftHand, rightHand } = this.props;
    const arm = { fromY: -23.8, thickness: 4.3, sleeveColor: shirtColor, handRadius: 2.5, skinColor };
    return (
      <>
        <GroundShadow cx={0} cy={0} rx={10.4} ry={2.3} />
        <Legs xs={[-5.7, 1]} y={-11.5} width={4.8} height={10.4} rx={2.4} color={trousersColor} />
        {leftHand && <Arm {...arm} fromX={-5.7} toX={leftHand[0]} toY={leftHand[1]} />}
        {rightHand && <Arm {...arm} fromX={5.7} toX={rightHand[0]} toY={rightHand[1]} />}
        <rect x="-8.5" y="-28.5" width="17.1" height="19" rx="7.6" fill={shirtColor} />
        <Face
          headX={0} headY={-36.2} headRadius={9} skinColor={skinColor}
          hairPath="M-9 -36.6 A9 9 0 0 1 9 -36.6 Q4.1 -41.1 0 -40.2 Q-4.1 -41.1 -9 -36.6Z"
          hairColor={hairColor}
          eyeXs={[-2.8, 2.8]} eyeY={-34.7} eyeRadius={1.2}
          cheekXs={[-4.8, 4.8]} cheekY={-31.9} cheekRadius={1.6}
          smilePath="M-2.2 -31.8 Q0 -29.5 2.2 -31.8" smileWidth={0.9}
        />
      </>
    );
  }

  /** Render the person's figure at their place. */
  render() {
    const { x, y, scale, figure = "adult" } = this.props;
    return (
      <PlacedPiece x={x} y={y} scale={scale}>
        {figure === "adult" ? this.renderAdult() : this.renderChild()}
      </PlacedPiece>
    );
  }
}
