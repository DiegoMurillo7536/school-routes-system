import { Component, type ReactNode } from "react";
import {
  DrawingPalette as Palette,
  SpeechBubbleStyle,
} from "@/shared/drawings/constants";
import PlacedPiece, { type PlacementProps } from "@/shared/drawings/PlacedPiece";

/** The tail of a bubble, which leaves its bottom edge and points at who speaks. */
interface SpeechBubbleTail {
  /** Where the tail starts and ends along the bottom edge, from the left edge of the bubble. */
  fromX: number;
  toX: number;
  /** The point of the tail, relative to the top left corner of the bubble; its y is greater than the height of the bubble. */
  tip: readonly [number, number];
}

/** The props of SpeechBubble: its place, its size, its color, its tail and what it says. */
interface SpeechBubbleProps extends PlacementProps {
  width: number;
  height: number;
  color: string;
  /** Whether the bubble is white with a border of its color, instead of filled with it. */
  outlined?: boolean;
  /** How round the corners are: the style that every bubble shares by default. */
  cornerRadius?: number;
  /** How thick the border of an outlined bubble is: the style that every bubble shares by default. */
  borderWidth?: number;
  /** The tail that points at who speaks; without it, the bubble has none. */
  tail?: SpeechBubbleTail;
  /** What is drawn in the bubble, relative to its top left corner. */
  children?: ReactNode;
}

/** A rounded speech bubble to place in any scene. Its x and y are its top left corner. */
export default class SpeechBubble extends Component<SpeechBubbleProps> {
  /** Return the fill and the border that the bubble and its tail share. */
  private get paint() {
    const { color, outlined = false, borderWidth = SpeechBubbleStyle.BORDER_WIDTH } = this.props;
    return outlined
      ? { fill: Palette.WHITE, stroke: color, strokeWidth: borderWidth }
      : { fill: color };
  }

  /** Render the tail and, in an outlined bubble, the patch that hides the border between both. */
  private renderTail({ fromX, toX, tip }: SpeechBubbleTail) {
    const { height, outlined } = this.props;
    const baseY = height - 1;
    return (
      <>
        <path d={`M${fromX} ${baseY} L${tip[0]} ${tip[1]} L${toX} ${baseY}Z`} {...this.paint} strokeLinejoin="round" />
        {outlined && (
          <rect x={fromX - 1} y={height - 6} width={toX - fromX + 2} height="6" fill={Palette.WHITE} />
        )}
      </>
    );
  }

  /** Render the bubble and its tail, then what it says. */
  render() {
    const {
      x, y, scale, width, height, tail, children,
      cornerRadius = SpeechBubbleStyle.CORNER_RADIUS,
    } = this.props;
    return (
      <PlacedPiece x={x} y={y} scale={scale}>
        <rect width={width} height={height} rx={cornerRadius} {...this.paint} />
        {tail && this.renderTail(tail)}
        {children}
      </PlacedPiece>
    );
  }
}
