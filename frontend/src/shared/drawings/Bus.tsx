import { Component } from "react";
import { Animation } from "@/shared/animations/Animation";
import {
  type BusPaint,
  BusPaints,
  BusPlate,
  BusSign,
  DrawingFont,
  DrawingPalette as Palette,
} from "@/shared/drawings/constants";
import PlacedPiece, { type PlacementProps } from "@/shared/drawings/PlacedPiece";

/** The props of Bus: its place, the text of its sign, which is blank by default, the side it faces, its paint and its license plate. */
interface BusProps extends PlacementProps {
  sign?: string;
  /** The size of the sign's text, in the units of the bus. */
  signFontSize?: number;
  /** Where the front of the bus is: "right" by default. */
  facing?: "left" | "right";
  /** The colors of its body: BusPaints.YELLOW by default. */
  paint?: BusPaint;
  /** The text of its license plate and its size, in the units of the bus; without it, the bus has none. */
  plate?: { text: string; fontSize: number };
}

/**
 * A school bus with a white sign on its side to place in any scene. Its x and y are the point of
 * the ground under its middle: the center of its shadow. At scale 1, it is about 500 wide and 262
 * tall. Its wheels turn inside a wrapper that plays movements, such as PlayOnOpen, and are still
 * elsewhere.
 */
export default class Bus extends Component<BusProps> {
  /** Return 1 for a bus that faces right, as it is drawn, or -1 for one that faces left. */
  private get direction() {
    return this.props.facing === "left" ? -1 : 1;
  }

  /** Render the shadow and the body, with its windows, windshield, headlight, bumper and empty sign. */
  private renderBody() {
    const { paint = BusPaints.YELLOW } = this.props;
    return (
      <>
        <ellipse cx="0" cy="0" rx="250" ry="14" fill={Palette.NEAR_BLACK} opacity="0.25" />
        <path d="M-214 -262 H156 Q186 -262 194 -232 L208 -170 Q246 -164 246 -130 V-62 Q246 -42 226 -42 H-226 Q-246 -42 -246 -62 V-230 Q-246 -262 -214 -262Z" fill={paint.body} />
        <path d="M-246 -80 H246 V-62 Q246 -42 226 -42 H-226 Q-246 -42 -246 -62Z" fill={paint.lowerBody} />
        {[-218, -134, -50, 34].map((x) => (
          <g key={x}>
            <rect x={x} y="-234" width="70" height="62" rx="12" fill={Palette.PALE_SKY_BLUE} />
            <path d={`M${x + 12} -184 L${x + 42} -226`} stroke={Palette.WHITE} strokeWidth="7" strokeLinecap="round" opacity="0.7" />
          </g>
        ))}
        <path d="M120 -234 H160 Q170 -234 173 -224 L186 -172 H120Z" fill={Palette.PALE_SKY_BLUE} />
        <circle cx="228" cy="-114" r="11" fill={Palette.HEADLIGHT} />
        <rect x="226" y="-66" width="30" height="14" rx="7" fill={Palette.NAVY} />
        <rect x={BusSign.CENTER_X - BusSign.WIDTH / 2} y="-154" width={BusSign.WIDTH} height="60" rx="12" fill={Palette.WHITE} stroke={paint.signBorder} strokeWidth="2" />
      </>
    );
  }

  /** Render the text, if there is one, centered on the sign, outside the mirrored shapes so that it can always be read. */
  private renderSignText() {
    const { sign, signFontSize } = this.props;
    return sign && (
      <text x={BusSign.CENTER_X * this.direction} y="-124" textAnchor="middle" dominantBaseline="central" fontFamily={DrawingFont.FAMILY} fontWeight="700" fontSize={signFontSize} fill={Palette.NAVY}>{sign}</text>
    );
  }

  /** Render the license plate, if it has one, between the wheels and, like the sign, always readable. */
  private renderPlate() {
    const { plate } = this.props;
    const centerX = BusPlate.CENTER_X * this.direction;
    return plate && (
      <>
        <rect x={centerX - BusPlate.WIDTH / 2} y="-90" width={BusPlate.WIDTH} height="38" rx="7" fill={Palette.WHITE} stroke={Palette.NAVY} strokeWidth="3" />
        <text x={centerX} y="-71" textAnchor="middle" dominantBaseline="central" fontFamily={DrawingFont.FAMILY} fontWeight="700" fontSize={plate.fontSize} fill={Palette.NAVY}>{plate.text}</text>
      </>
    );
  }

  /** Render the two wheels: a tire, its hubcap, the spokes that show while it turns and the hub. */
  private renderWheels() {
    return [-134, 126].map((cx) => (
      <g key={cx} {...Animation.turn()}>
        <circle cx={cx} cy="-38" r="36" fill={Palette.NAVY} />
        <circle cx={cx} cy="-38" r="16" fill={Palette.LIGHT_SLATE} />
        <path {...Animation.shownWhilePlaying()} d={`M${cx - 16} -38 H${cx + 16} M${cx} -54 V-22`} stroke={Palette.NAVY} strokeWidth="4" />
        <circle cx={cx} cy="-38" r="6" fill={Palette.DARK_SLATE} />
      </g>
    ));
  }

  /** Render the body and the wheels, mirrored in a bus that faces left so that they also turn that way, then the text of the sign and the license plate. */
  render() {
    const { x, y, scale } = this.props;
    return (
      <PlacedPiece x={x} y={y} scale={scale}>
        <g transform={`scale(${this.direction} 1)`}>
          {this.renderBody()}
          {this.renderWheels()}
        </g>
        {this.renderSignText()}
        {this.renderPlate()}
      </PlacedPiece>
    );
  }
}
