import { Component } from "react";
import { HeroAnimationTimes } from "@/routes/home/constants";
import { Animation } from "@/shared/animations/Animation";
import Bus from "@/shared/drawings/Bus";
import Person from "@/shared/drawings/Person";
import SafetyVest from "@/shared/drawings/SafetyVest";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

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
        <rect x={x - 5} y={trunkTop} width="10" height={trunkHeight} rx="5" fill={Palette.WOOD_BROWN} />
        <circle cx={x} cy={canopyY} r={canopyRadius} fill={canopyColor} />
      </>
    );
  }
}

/** Storybook drawing of a route monitor holding a child's hand at a bus stop while the school bus arrives. */
export default class HeroIllustration extends LocalizedComponent {
  /** Render the sun and the clouds. */
  private renderSky() {
    return (
      <>
        <circle cx="980" cy="80" r="40" fill={Palette.SUN_YELLOW} />
        <ellipse cx="220" cy="80" rx="60" ry="18" fill={Palette.WHITE} />
        <ellipse cx="640" cy="60" rx="46" ry="14" fill={Palette.WHITE} />
      </>
    );
  }

  /** Render the two rolling hills and the trees on them. */
  private renderLandscape() {
    return (
      <>
        <path d="M0 220 Q300 120 600 200 T1120 160 V345 H0Z" fill={Palette.HERO_FAR_HILL} />
        <path d="M0 260 Q200 180 420 240 T820 220 T1120 210 V345 H0Z" fill={Palette.HERO_GRASS} />
        <Tree x={522} trunkTop={250} trunkHeight={40} canopyY={236} canopyRadius={28} canopyColor={Palette.DARK_TREE_LEAVES} />
        <Tree x={602} trunkTop={258} trunkHeight={34} canopyY={246} canopyRadius={22} canopyColor={Palette.LEAF_GREEN} />
        <Tree x={690} trunkTop={246} trunkHeight={44} canopyY={230} canopyRadius={32} canopyColor={Palette.DARK_TREE_LEAVES} />
      </>
    );
  }

  /** Render the sidewalk, the road with its lane marking and the grass verge below. */
  private renderRoad() {
    return (
      <>
        <rect x="0" y="330" width="1120" height="15" fill={Palette.SIDEWALK} />
        <rect x="0" y="345" width="1120" height="50" fill={Palette.HERO_ROAD} />
        <path d="M0 370 H1120" stroke={Palette.LANE_MARKING} strokeWidth="3" strokeDasharray="18 14" />
        <rect x="0" y="395" width="1120" height="25" fill={Palette.HERO_GRASS} />
      </>
    );
  }

  /** Render the bus stop: a pole topped by a round sign with a bus pictogram. */
  private renderBusStopSign() {
    return (
      <>
        <rect x="397" y="246" width="7" height="92" rx="3.5" fill={Palette.DARK_SLATE} />
        <circle cx="400" cy="240" r="24" fill={Palette.BRAND_BLUE} />
        <rect x="389" y="229" width="22" height="17" rx="5" fill="none" stroke={Palette.WHITE} strokeWidth="2.5" />
        <path d="M389 238 H411 M394 246 V251 M406 246 V251" stroke={Palette.WHITE} strokeWidth="2.5" strokeLinecap="round" />
      </>
    );
  }

  /** Render the school bus, which drives in from the right and faces left. */
  private renderSchoolBus() {
    return (
      <g {...Animation.driveIn()}>
        <Bus facing="left" x={941.6} y={372.1} scale={0.68} sign={this.copy.busSign} signFontSize={38} />
      </g>
    );
  }

  /** Render the child with a backpack, reaching up to hold the monitor's hand. */
  private renderChild() {
    return (
      <Person
        figure="child" x={196} y={342} scale={2.64}
        skinColor={Palette.LIGHT_SKIN} hairColor={Palette.BLACK_HAIR} shirtColor={Palette.SCHOOL_YELLOW} trousersColor={Palette.CHILD_TROUSERS}
        rightHand={[11.4, -27.3]} backpack={{ color: Palette.BRAND_BLUE, side: "left" }}
      />
    );
  }

  /** Render the route monitor in a safety vest, holding the child's hand and waving. */
  private renderMonitor() {
    return (
      <Person
        x={272} y={341.5} scale={2.5}
        skinColor={Palette.MEDIUM_SKIN} hairColor={Palette.DARK_BROWN_HAIR} shirtColor={Palette.PURPLE_SHIRT} trousersColor={Palette.NAVY}
        leftHand={[-18.4, -28.6]} rightHand={[23.2, -69.4]}
        rightArmMovement={Animation.wave({ delay: HeroAnimationTimes.MONITOR_WAVE_DELAY })}
        hairStyle="bun" wearing={<SafetyVest />}
      />
    );
  }

  /** Render the illustration as an accessible image, back to front. */
  render() {
    return (
      <svg
        viewBox="0 0 1120 420"
        role="img"
        aria-label={this.copy.heroIllustrationName}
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
