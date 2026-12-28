import { Component } from "react";
import { DrawingFont, DrawingPalette as Palette, SchoolSign } from "@/shared/drawings/constants";
import PlacedPiece, { type PlacementProps } from "@/shared/drawings/PlacedPiece";

/** The props of School: its place and the text of its sign. */
interface SchoolProps extends PlacementProps {
  sign: string;
  /** The size of the sign's text, in the units of the school. */
  signFontSize: number;
}

/**
 * A school with a clock tower, a flag and a white sign across its front to place in any scene. Its
 * x and y are the point of the ground under the middle of its door. At scale 1, it is 472 wide and
 * about 316 tall.
 */
export default class School extends Component<SchoolProps> {
  /** Render the flag on its pole, which starts at the top of the tower. */
  private renderFlag() {
    return (
      <>
        <path d="M0 -264 V-314" stroke={Palette.DARK_SLATE} strokeWidth="5" strokeLinecap="round" />
        <path d="M2 -312 H46 L34 -298 L46 -284 H2Z" fill={Palette.BRAND_BLUE} />
      </>
    );
  }

  /** Render the long building and the tower in front of it, each with its roof, and the clock. */
  private renderBuilding() {
    return (
      <>
        <rect x="-220" y="-128" width="440" height="128" fill={Palette.SCHOOL_WALL} />
        <path d="M-236 -124 L-214 -164 H214 L236 -124Z" fill={Palette.SCHOOL_ROOF} />
        <rect x="-74" y="-210" width="148" height="210" fill={Palette.SCHOOL_WALL} />
        <path d="M-92 -204 L0 -268 L92 -204Z" fill={Palette.SCHOOL_ROOF} />
        <circle cx="0" cy="-226" r="15" fill={Palette.WHITE} />
        <path d="M0 -235 V-226 H7" stroke={Palette.NAVY} strokeWidth="3" fill="none" strokeLinecap="round" />
      </>
    );
  }

  /** Render the two windows on each side of the door. */
  private renderWindows() {
    return [-196, -134, 88, 150].map((x) => (
      <g key={x}>
        <rect x={x} y="-98" width="46" height="54" rx="6" fill={Palette.PALE_SKY_BLUE} />
        <path d={`M${x + 23} -98 V-44 M${x} -71 H${x + 46}`} stroke={Palette.WHITE} strokeWidth="4" />
      </g>
    ));
  }

  /** Render the double door with its two knobs. */
  private renderDoor() {
    return (
      <>
        <rect x="-36" y="-98" width="72" height="98" rx="8" fill={Palette.WOOD_BROWN} />
        <path d="M0 -98 V0" stroke={Palette.SCHOOL_WALL} strokeWidth="3" />
        <circle cx="-9" cy="-46" r="4" fill={Palette.SUN_YELLOW} />
        <circle cx="9" cy="-46" r="4" fill={Palette.SUN_YELLOW} />
      </>
    );
  }

  /** Render the sign with its text centered on it. */
  private renderSign() {
    const { sign, signFontSize } = this.props;
    return (
      <>
        <rect x={-SchoolSign.WIDTH / 2} y="-184" width={SchoolSign.WIDTH} height="58" rx="12" fill={Palette.WHITE} stroke={Palette.PAPER_EDGE} strokeWidth="3" />
        <text x="0" y="-155" textAnchor="middle" dominantBaseline="central" fontFamily={DrawingFont.FAMILY} fontWeight="700" fontSize={signFontSize} fill={Palette.NAVY}>{sign}</text>
      </>
    );
  }

  /** Render the school, back to front. */
  render() {
    const { x, y, scale } = this.props;
    return (
      <PlacedPiece x={x} y={y} scale={scale}>
        {this.renderFlag()}
        {this.renderBuilding()}
        {this.renderWindows()}
        {this.renderDoor()}
        {this.renderSign()}
      </PlacedPiece>
    );
  }
}
