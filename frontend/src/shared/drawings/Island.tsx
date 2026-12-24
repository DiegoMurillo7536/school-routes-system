import { Component, type ReactNode } from "react";
import PlacedPiece, { type PlacementProps } from "@/shared/drawings/PlacedPiece";

/** The props of Island: its place, its colors and what is on it. */
interface IslandProps extends PlacementProps {
  sandColor: string;
  grassColor: string;
  tuftColor: string;
  /** What is drawn on top, relative to the center of the grass. */
  children?: ReactNode;
}

/**
 * A small sandy island with a grassy top to place in any scene. Its x and y are the center of the
 * grass. At scale 1, the island is 204 wide and its grass, 168 wide and 30 tall.
 */
export default class Island extends Component<IslandProps> {
  /** Render the sand, the grass and its tufts, then what is on the island. */
  render() {
    const { x, y, scale, sandColor, grassColor, tuftColor, children } = this.props;
    return (
      <PlacedPiece x={x} y={y} scale={scale}>
        <ellipse cx="0" cy="9" rx="102" ry="22" fill={sandColor} />
        <ellipse cx="0" cy="0" rx="84" ry="15" fill={grassColor} />
        <path d="M-66 -2 Q-58 -6 -50 -2 M46 2 Q54 -2 62 2" stroke={tuftColor} strokeWidth="2" fill="none" strokeLinecap="round" />
        {children}
      </PlacedPiece>
    );
  }
}
