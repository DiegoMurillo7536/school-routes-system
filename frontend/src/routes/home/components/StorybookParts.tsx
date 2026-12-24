import { Component, type ReactNode } from "react";
import { HeroIllustrationPalette as Palette } from "@/routes/home/constants";

/** The props of GroundShadow: the soft oval a figure casts on the sidewalk. */
interface GroundShadowProps {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

/** The faint shadow under a standing figure. */
export class GroundShadow extends Component<GroundShadowProps> {
  /** Render the shadow as a translucent ellipse. */
  render() {
    const { cx, cy, rx, ry } = this.props;
    return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={Palette.SHADOW} opacity="0.12" />;
  }
}

/** The props of Legs: the left edge of each leg and their shared size and color. */
interface LegsProps {
  xs: readonly [number, number];
  y: number;
  width: number;
  height: number;
  rx: number;
  color: string;
}

/** A pair of rounded legs standing side by side. */
export class Legs extends Component<LegsProps> {
  /** Render one rounded rectangle per leg. */
  render() {
    const { xs, y, width, height, rx, color } = this.props;
    return xs.map((x) => (
      <rect key={x} x={x} y={y} width={width} height={height} rx={rx} fill={color} />
    ));
  }
}

/** The props of Arm: the shoulder, the hand, the sleeve and the skin. */
interface ArmProps {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  thickness: number;
  sleeveColor: string;
  handRadius: number;
  skinColor: string;
}

/** A straight sleeved arm from the shoulder that ends in a round hand. */
export class Arm extends Component<ArmProps> {
  /** Render the sleeve as a thick rounded stroke, then the hand at its end. */
  render() {
    const { fromX, fromY, toX, toY, thickness, sleeveColor, handRadius, skinColor } =
      this.props;
    return (
      <>
        <path d={`M${fromX} ${fromY} L${toX} ${toY}`} stroke={sleeveColor} strokeWidth={thickness} strokeLinecap="round" />
        <circle cx={toX} cy={toY} r={handRadius} fill={skinColor} />
      </>
    );
  }
}

/** The props of Face: the head, the hair cap and the position of each feature. */
interface FaceProps {
  headX: number;
  headY: number;
  headRadius: number;
  skinColor: string;
  hairPath: string;
  hairColor: string;
  eyeXs: readonly [number, number];
  eyeY: number;
  eyeRadius: number;
  cheekXs: readonly [number, number];
  cheekY: number;
  cheekRadius: number;
  smilePath: string;
  smileWidth: number;
  /** Hair accessories, such as a bun, drawn over the hair and under the features. */
  children?: ReactNode;
}

/** A smiling storybook face: round head, hair cap, eyes, rosy cheeks and a smile. */
export class Face extends Component<FaceProps> {
  /** Render the head, the hair and its accessories, then the facial features on top. */
  render() {
    const {
      headX, headY, headRadius, skinColor, hairPath, hairColor,
      eyeXs, eyeY, eyeRadius, cheekXs, cheekY, cheekRadius,
      smilePath, smileWidth, children,
    } = this.props;
    return (
      <>
        <circle cx={headX} cy={headY} r={headRadius} fill={skinColor} />
        <path d={hairPath} fill={hairColor} />
        {children}
        {eyeXs.map((x) => (
          <circle key={`eye-${x}`} cx={x} cy={eyeY} r={eyeRadius} fill={Palette.INK} />
        ))}
        {cheekXs.map((x) => (
          <circle key={`cheek-${x}`} cx={x} cy={cheekY} r={cheekRadius} fill={Palette.CHEEK} />
        ))}
        <path d={smilePath} stroke={Palette.INK} strokeWidth={smileWidth} strokeLinecap="round" fill="none" />
      </>
    );
  }
}
