import { Component } from "react";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";
import PlacedPiece, { type PlacementProps } from "@/shared/drawings/PlacedPiece";

/**
 * A white cloud with two puffs to place in any scene. Its x and y are the center of its flat base.
 * At scale 1, it is 104 wide and 61 tall.
 */
export default class Cloud extends Component<PlacementProps> {
  /** Render the base and the two puffs on it. */
  render() {
    const { x, y, scale } = this.props;
    return (
      <PlacedPiece x={x} y={y} scale={scale}>
        <g fill={Palette.WHITE}>
          <ellipse cx="0" cy="0" rx="52" ry="17" />
          <circle cx="-16" cy="-14" r="21" />
          <circle cx="16" cy="-18" r="26" />
        </g>
      </PlacedPiece>
    );
  }
}
