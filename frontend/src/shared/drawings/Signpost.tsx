import { Component } from "react";
import { DrawingFont, DrawingPalette as Palette } from "@/shared/drawings/constants";
import PlacedPiece, { type PlacementProps } from "@/shared/drawings/PlacedPiece";

/** The props of Signpost: its place and the text of each of its boards. */
interface SignpostProps extends PlacementProps {
  /** The text of the upper board, which points left. */
  leftSign: string;
  /** The text of the lower board, which points right. */
  rightSign: string;
}

/**
 * A wooden post with two boards that point to opposite sides, to place in any scene. Its x and y
 * are the bottom of the post. At scale 1, it is about 212 wide and 196 tall.
 */
export default class Signpost extends Component<SignpostProps> {
  /** Render the text of a board, centered on the given point. */
  private renderText(text: string, x: number, y: number) {
    return (
      <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={DrawingFont.FAMILY} fontWeight="700" fontSize="19" fill={Palette.NAVY}>{text}</text>
    );
  }

  /** Render the post, then the board that points left and the one that points right, each with its text. */
  render() {
    const { x, y, scale, leftSign, rightSign } = this.props;
    return (
      <PlacedPiece x={x} y={y} scale={scale}>
        <rect x="-6" y="-196" width="12" height="196" rx="4" fill={Palette.WOOD_BROWN} />
        <g stroke={Palette.WOOD_BROWN} strokeWidth="4" strokeLinejoin="round">
          <path d="M44 -176 H-78 L-104 -151 L-78 -126 H44Z" fill={Palette.WHITE} />
          <path d="M-44 -114 H78 L104 -89 L78 -64 H-44Z" fill={Palette.SCHOOL_YELLOW} />
        </g>
        {this.renderText(leftSign, -22, -151)}
        {this.renderText(rightSign, 22, -89)}
      </PlacedPiece>
    );
  }
}
