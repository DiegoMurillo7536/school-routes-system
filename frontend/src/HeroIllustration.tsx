import { Component, type ReactNode } from "react";
import {
  HeroIllustrationCopy,
  HeroIllustrationPalette as Palette,
} from "./constants";

/** The props of Tree: where the trunk stands and how big and green the canopy is. */
interface TreeProps {
  x: number;
  trunkTop: number;
  trunkHeight: number;
  canopyY: number;
  canopyRadius: number;
  canopyColor: string;
}

/** A round storybook tree: a trunk centered on x under a circular canopy. */
class Tree extends Component<TreeProps> {
  /** Render the trunk first so the canopy overlaps its top. */
  render() {
    const { x, trunkTop, trunkHeight, canopyY, canopyRadius, canopyColor } =
      this.props;
    return (
      <>
        <rect x={x - 5} y={trunkTop} width="10" height={trunkHeight} rx="5" fill={Palette.TREE_TRUNK} />
        <circle cx={x} cy={canopyY} r={canopyRadius} fill={canopyColor} />
      </>
    );
  }
}

/** The props of Wheel: the center of the wheel. */
interface WheelProps {
  cx: number;
  cy: number;
}

/** A bus wheel: a dark tire around a light hubcap. */
class Wheel extends Component<WheelProps> {
  /** Render the tire and its hubcap. */
  render() {
    const { cx, cy } = this.props;
    return (
      <>
        <circle cx={cx} cy={cy} r="27" fill={Palette.INK} />
        <circle cx={cx} cy={cy} r="11" fill={Palette.HUBCAP} />
      </>
    );
  }
}

/** The props of GroundShadow: the soft oval a figure casts on the sidewalk. */
interface GroundShadowProps {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

/** The faint shadow under a standing figure. */
class GroundShadow extends Component<GroundShadowProps> {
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
class Legs extends Component<LegsProps> {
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
class Arm extends Component<ArmProps> {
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
class Face extends Component<FaceProps> {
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

/** Storybook drawing of a route monitor holding a child's hand at a bus stop while the school bus arrives. */
export default class HeroIllustration extends Component {
  /** Render the sun and the clouds. */
  private renderSky() {
    return (
      <>
        <circle cx="980" cy="80" r="40" fill={Palette.SUN} />
        <ellipse cx="220" cy="80" rx="60" ry="18" fill={Palette.WHITE} />
        <ellipse cx="640" cy="60" rx="46" ry="14" fill={Palette.WHITE} />
      </>
    );
  }

  /** Render the two rolling hills and the trees on them. */
  private renderLandscape() {
    return (
      <>
        <path d="M0 220 Q300 120 600 200 T1120 160 V345 H0Z" fill={Palette.FAR_HILL} />
        <path d="M0 260 Q200 180 420 240 T820 220 T1120 210 V345 H0Z" fill={Palette.GRASS} />
        <Tree x={522} trunkTop={250} trunkHeight={40} canopyY={236} canopyRadius={28} canopyColor={Palette.DARK_LEAVES} />
        <Tree x={602} trunkTop={258} trunkHeight={34} canopyY={246} canopyRadius={22} canopyColor={Palette.LIGHT_LEAVES} />
        <Tree x={690} trunkTop={246} trunkHeight={44} canopyY={230} canopyRadius={32} canopyColor={Palette.DARK_LEAVES} />
      </>
    );
  }

  /** Render the sidewalk, the road with its lane marking and the grass verge below. */
  private renderRoad() {
    return (
      <>
        <rect x="0" y="330" width="1120" height="15" fill={Palette.SIDEWALK} />
        <rect x="0" y="345" width="1120" height="50" fill={Palette.ROAD} />
        <path d="M0 370 H1120" stroke={Palette.LANE_MARKING} strokeWidth="3" strokeDasharray="18 14" />
        <rect x="0" y="395" width="1120" height="25" fill={Palette.GRASS} />
      </>
    );
  }

  /** Render the bus stop: a pole topped by a round sign with a bus pictogram. */
  private renderBusStopSign() {
    return (
      <>
        <rect x="397" y="246" width="7" height="92" rx="3.5" fill={Palette.SIGN_POLE} />
        <circle cx="400" cy="240" r="24" fill={Palette.BRAND_BLUE} />
        <rect x="389" y="229" width="22" height="17" rx="5" fill="none" stroke={Palette.WHITE} strokeWidth="2.5" />
        <path d="M389 238 H411 M394 246 V251 M406 246 V251" stroke={Palette.WHITE} strokeWidth="2.5" strokeLinecap="round" />
      </>
    );
  }

  /** Render the school bus, mirrored so it drives in from the right, and its sign. */
  private renderSchoolBus() {
    return (
      <>
        <g transform="translate(1150 -8) scale(-1 1)">
          <ellipse cx="190" cy="378" rx="160" ry="8" fill={Palette.SHADOW} opacity="0.15" />
          <rect x="40" y="196" width="300" height="152" rx="40" fill={Palette.SCHOOL_YELLOW} />
          {[62, 124, 186].map((x) => (
            <rect key={x} x={x} y="216" width="54" height="52" rx="16" fill={Palette.BUS_WINDOW} />
          ))}
          <path d="M72 228 Q82 222 92 228 M134 228 Q144 222 154 228 M196 228 Q206 222 216 228" stroke={Palette.WHITE} strokeWidth="5" strokeLinecap="round" fill="none" />
          <rect x="250" y="212" width="42" height="120" rx="14" fill={Palette.BUS_WINDOW} />
          <path d="M271 218 V326" stroke={Palette.BUS_DOOR_SEAM} strokeWidth="3" />
          <rect x="298" y="212" width="34" height="64" rx="16" fill={Palette.BUS_WINDOW} />
          <rect x="40" y="286" width="210" height="10" rx="5" fill={Palette.NAVY} />
          <circle cx="326" cy="314" r="9" fill={Palette.HEADLIGHT} />
          <rect x="30" y="336" width="320" height="16" rx="8" fill={Palette.BUMPER} />
          <Wheel cx={100} cy={352} />
          <Wheel cx={284} cy={352} />
        </g>
        <text x="1005" y="314" textAnchor="middle" fontFamily="Lexend, sans-serif" fontWeight="700" fontSize="20" fill={Palette.NAVY}>{HeroIllustrationCopy.BUS_SIGN}</text>
      </>
    );
  }

  /** Render the child with a backpack, reaching up to hold the monitor's hand. */
  private renderChild() {
    return (
      <g>
        <GroundShadow cx={196} cy={341.5} rx={27.5} ry={6} />
        <Legs xs={[181, 198.5]} y={311.5} width={12.5} height={27.5} rx={6.2} color={Palette.CHILD_TROUSERS} />
        <rect x="161" y="271.5" width="20" height="37.5" rx="8.8" fill={Palette.BRAND_BLUE} />
        <Arm fromX={211} fromY={279} toX={226} toY={270} thickness={11.2} sleeveColor={Palette.SCHOOL_YELLOW} handRadius={6.5} skinColor={Palette.CHILD_SKIN} />
        <rect x="173.5" y="266.5" width="45" height="50" rx="20" fill={Palette.SCHOOL_YELLOW} />
        <Face
          headX={196} headY={246.5} headRadius={23.8} skinColor={Palette.CHILD_SKIN}
          hairPath="M172.2 245.2 A23.8 23.8 0 0 1 219.8 245.2 Q206.7 233.4 196 235.8 Q185.3 233.4 172.2 245.2Z"
          hairColor={Palette.CHILD_HAIR}
          eyeXs={[188.6, 203.4]} eyeY={250.2} eyeRadius={3.1}
          cheekXs={[183.3, 208.7]} cheekY={257.8} cheekRadius={4.3}
          smilePath="M190.3 258 Q196 264.1 201.7 258" smileWidth={2.5}
        />
      </g>
    );
  }

  /** Render the route monitor in a safety vest, holding the child's hand and waving. */
  private renderMonitor() {
    return (
      <g>
        <GroundShadow cx={272} cy={341.5} rx={37.5} ry={7.5} />
        <Legs xs={[252, 277]} y={289} width={15} height={50} rx={7.5} color={Palette.NAVY} />
        <Arm fromX={249.5} fromY={234} toX={226} toY={270} thickness={15} sleeveColor={Palette.MONITOR_UNIFORM} handRadius={8} skinColor={Palette.MONITOR_SKIN} />
        <Arm fromX={294.5} fromY={234} toX={330} toY={168} thickness={15} sleeveColor={Palette.MONITOR_UNIFORM} handRadius={8} skinColor={Palette.MONITOR_SKIN} />
        <rect x="242" y="219" width="60" height="85" rx="27.5" fill={Palette.MONITOR_UNIFORM} />
        <rect x="249.5" y="226.5" width="45" height="70" rx="20" fill={Palette.SAFETY_VEST} />
        <rect x="249.5" y="256.5" width="45" height="7.5" fill={Palette.VEST_STRIPE} />
        <Face
          headX={272} headY={189} headRadius={30} skinColor={Palette.MONITOR_SKIN}
          hairPath="M242 187.8 A30 30 0 0 1 302 187.8 Q285.5 172.5 272 175.5 Q258.5 172.5 242 187.8Z"
          hairColor={Palette.MONITOR_HAIR}
          eyeXs={[261.5, 282.5]} eyeY={193.5} eyeRadius={3.8}
          cheekXs={[254, 290]} cheekY={202.8} cheekRadius={5.8}
          smilePath="M265 203 Q272 210.5 279 203" smileWidth={3}
        >
          <circle cx="294.5" cy="162" r="12.6" fill={Palette.MONITOR_HAIR} />
        </Face>
      </g>
    );
  }

  /** Render the illustration as an accessible image, back to front. */
  render() {
    return (
      <svg
        viewBox="0 0 1120 420"
        role="img"
        aria-label={HeroIllustrationCopy.ACCESSIBLE_NAME}
        className="block h-auto w-full"
      >
        {this.renderSky()}
        {this.renderLandscape()}
        {this.renderRoad()}
        {this.renderBusStopSign()}
        {this.renderSchoolBus()}
        {this.renderChild()}
        {this.renderMonitor()}
      </svg>
    );
  }
}
