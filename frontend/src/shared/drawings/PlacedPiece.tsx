import { Component, type ReactNode } from "react";

/** The props that place any piece in its scene. */
export interface PlacementProps {
  /** Where the origin of the piece goes in the scene; each piece says which of its points that is. */
  x: number;
  y: number;
  /** How big the piece is, where 1, the default, is the size it is drawn at. */
  scale?: number;
}

/** The props of PlacedPiece: its place and the shapes of the piece, drawn around its origin. */
interface PlacedPieceProps extends PlacementProps {
  children: ReactNode;
}

/** The group around a whole piece, which moves and resizes everything inside it together. */
export default class PlacedPiece extends Component<PlacedPieceProps> {
  /** Render the shapes in one group with the only transform that places them. */
  render() {
    const { x, y, scale = 1, children } = this.props;
    return <g transform={`translate(${x} ${y}) scale(${scale})`}>{children}</g>;
  }
}
