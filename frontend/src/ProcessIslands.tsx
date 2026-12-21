import { Component, type ComponentType, type ReactNode } from "react";
import { ProcessIllustrationPalette as Palette } from "./constants";
import { Arm, Face, GroundShadow, Legs } from "./StorybookParts";

/** The props of every island illustration: its accessible name and its step number. */
export interface IslandProps {
  label: string;
  number: number;
}

/** The props of Island: its accessible name, the marker in its corner and the scene drawn on it. */
interface IslandFrameProps {
  label: string;
  marker: ReactNode;
  children: ReactNode;
}

/** A small sandy island with a grassy top, drawn as an accessible image with a scene and a corner marker. */
class Island extends Component<IslandFrameProps> {
  /** Render the sand, the grass and its tufts, then the scene and the marker on top. */
  render() {
    const { label, marker, children } = this.props;
    return (
      <svg viewBox="0 0 220 150" role="img" aria-label={label} className="h-auto w-full max-w-[220px]">
        <ellipse cx="110" cy="124" rx="102" ry="22" fill={Palette.SAND} />
        <ellipse cx="110" cy="115" rx="84" ry="15" fill={Palette.ISLAND_GRASS} />
        <path d="M44 113 Q52 109 60 113 M156 117 Q164 113 172 117" stroke={Palette.GRASS_TUFT} strokeWidth="2" fill="none" strokeLinecap="round" />
        {children}
        {marker}
      </svg>
    );
  }
}

/** The props of NumberMarker: the step number it shows. */
interface NumberMarkerProps {
  number: number;
}

/** A round blue badge with the step number, drawn in the island's top-left corner. */
class NumberMarker extends Component<NumberMarkerProps> {
  /** Render the badge and its number. */
  render() {
    return (
      <>
        <circle cx="26" cy="26" r="20" fill={Palette.BRAND_BLUE} />
        <text x="26" y="33" textAnchor="middle" fontFamily="Lexend, sans-serif" fontWeight="700" fontSize="20" fill={Palette.WHITE}>
          {this.props.number}
        </text>
      </>
    );
  }
}

/** A round green badge with the treasure map's X, drawn in the last island's top-left corner. */
class TreasureMarker extends Component {
  /** Render the badge and its X. */
  render() {
    return (
      <>
        <circle cx="26" cy="26" r="20" fill={Palette.HOME_GREEN} />
        <path d="M19 19 L33 33 M33 19 L19 33" stroke={Palette.WHITE} strokeWidth="4" strokeLinecap="round" />
      </>
    );
  }
}

/** Step 1: two tutors and a route monitor with their badges register in the system. */
class RegistrationIsland extends Component<IslandProps> {
  /** Render the registration card floating above the group. */
  private renderCard() {
    return (
      <>
        <rect x="160" y="8" width="50" height="36" rx="10" fill={Palette.WHITE} stroke={Palette.BRAND_BLUE} strokeWidth="2" />
        <circle cx="172" cy="21" r="5" fill={Palette.BRAND_BLUE} />
        <path d="M164 35 Q172 27 180 35" stroke={Palette.BRAND_BLUE} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M185 19 H202 M185 27 H199 M185 35 H194" stroke={Palette.SKETCH_LINE} strokeWidth="3" strokeLinecap="round" />
      </>
    );
  }

  /** Render the tutor on the left, in purple with long black hair. */
  private renderLeftTutor() {
    return (
      <g>
        <GroundShadow cx={76} cy={114} rx={14.2} ry={2.8} />
        <Legs xs={[68.4, 77.9]} y={94} width={5.7} height={19} rx={2.8} color={Palette.NAVY} />
        <Arm fromX={67.5} fromY={73.1} toX={64} toY={92} thickness={5.7} sleeveColor={Palette.TUTOR_PURPLE} handRadius={3} skinColor={Palette.DEEP_SKIN} />
        <rect x="64.6" y="67.4" width="22.8" height="32.3" rx="10.4" fill={Palette.TUTOR_PURPLE} />
        <rect x="73.2" y="73.1" width="5.7" height="7.6" rx="1.4" fill={Palette.WHITE} />
        <Face
          headX={76} headY={56} headRadius={11.4} skinColor={Palette.DEEP_SKIN}
          hairPath="M64.6 55.5 A11.4 11.4 0 0 1 87.4 55.5 Q81.1 49.7 76 50.9 Q70.9 49.7 64.6 55.5Z"
          hairColor={Palette.BLACK_HAIR}
          eyeXs={[72, 80]} eyeY={57.7} eyeRadius={1.4}
          cheekXs={[69.2, 82.8]} cheekY={61.2} cheekRadius={2.2}
          smilePath="M73.3 61.3 Q76 64.2 78.7 61.3" smileWidth={1.1}
        >
          <rect x="63.5" y="54.1" width="4.8" height="17.1" rx="2.4" fill={Palette.BLACK_HAIR} />
          <rect x="83.8" y="54.1" width="4.8" height="17.1" rx="2.4" fill={Palette.BLACK_HAIR} />
        </Face>
      </g>
    );
  }

  /** Render the tutor on the right, in sky blue with a bun. */
  private renderRightTutor() {
    return (
      <g>
        <GroundShadow cx={144} cy={114} rx={14.2} ry={2.8} />
        <Legs xs={[136.4, 145.9]} y={94} width={5.7} height={19} rx={2.8} color={Palette.NAVY} />
        <Arm fromX={152.6} fromY={73.1} toX={156} toY={92} thickness={5.7} sleeveColor={Palette.SKY_SHIRT} handRadius={3} skinColor={Palette.LIGHT_SKIN} />
        <rect x="132.6" y="67.4" width="22.8" height="32.3" rx="10.4" fill={Palette.SKY_SHIRT} />
        <rect x="141.2" y="73.1" width="5.7" height="7.6" rx="1.4" fill={Palette.WHITE} />
        <Face
          headX={144} headY={56} headRadius={11.4} skinColor={Palette.LIGHT_SKIN}
          hairPath="M132.6 55.5 A11.4 11.4 0 0 1 155.4 55.5 Q149.1 49.7 144 50.9 Q138.9 49.7 132.6 55.5Z"
          hairColor={Palette.BROWN_HAIR}
          eyeXs={[140, 148]} eyeY={57.7} eyeRadius={1.4}
          cheekXs={[137.2, 150.8]} cheekY={61.2} cheekRadius={2.2}
          smilePath="M141.3 61.3 Q144 64.2 146.7 61.3" smileWidth={1.1}
        >
          <circle cx="152.6" cy="45.7" r="4.8" fill={Palette.BROWN_HAIR} />
        </Face>
      </g>
    );
  }

  /** Render the route monitor in the middle, in a safety vest. */
  private renderMonitor() {
    return (
      <g>
        <GroundShadow cx={110} cy={116} rx={15} ry={3} />
        <Legs xs={[102, 112]} y={95} width={6} height={20} rx={3} color={Palette.NAVY} />
        <Arm fromX={101} fromY={73} toX={96} toY={92} thickness={6} sleeveColor={Palette.BRAND_BLUE} handRadius={3.2} skinColor={Palette.MONITOR_SKIN} />
        <Arm fromX={119} fromY={73} toX={124} toY={92} thickness={6} sleeveColor={Palette.BRAND_BLUE} handRadius={3.2} skinColor={Palette.MONITOR_SKIN} />
        <rect x="98" y="67" width="24" height="34" rx="11" fill={Palette.BRAND_BLUE} />
        <rect x="101" y="70" width="18" height="28" rx="8" fill={Palette.SAFETY_VEST} />
        <rect x="101" y="82" width="18" height="3" fill={Palette.VEST_STRIPE} />
        <Face
          headX={110} headY={55} headRadius={12} skinColor={Palette.MONITOR_SKIN}
          hairPath="M98 54.5 A12 12 0 0 1 122 54.5 Q115.4 48.4 110 49.6 Q104.6 48.4 98 54.5Z"
          hairColor={Palette.MONITOR_HAIR}
          eyeXs={[105.8, 114.2]} eyeY={56.8} eyeRadius={1.5}
          cheekXs={[102.8, 117.2]} cheekY={60.5} cheekRadius={2.3}
          smilePath="M107.2 60.6 Q110 63.6 112.8 60.6" smileWidth={1.2}
        />
      </g>
    );
  }

  /** Render the island with the card and the three people. */
  render() {
    return (
      <Island label={this.props.label} marker={<NumberMarker number={this.props.number} />}>
        {this.renderCard()}
        {this.renderLeftTutor()}
        {this.renderRightTutor()}
        {this.renderMonitor()}
      </Island>
    );
  }
}

/** Step 2: a route monitor picks up two children at the school door. */
class PickUpIsland extends Component<IslandProps> {
  /** Render the school building with its flag. */
  private renderSchool() {
    return (
      <>
        <rect x="34" y="72" width="56" height="40" rx="6" fill={Palette.SCHOOL_WALL} stroke={Palette.AMBER_OUTLINE} strokeWidth="1.5" />
        <path d="M28 76 Q62 44 96 76Z" fill={Palette.SCHOOL_ROOF} />
        <rect x="56" y="90" width="13" height="22" rx="6" fill={Palette.DOOR} />
        <rect x="40" y="80" width="10" height="9" rx="3" fill={Palette.WINDOW} />
        <rect x="74" y="80" width="10" height="9" rx="3" fill={Palette.WINDOW} />
        <path d="M62 54 V36" stroke={Palette.OUTLINE} strokeWidth="2" />
        <path d="M62 36 Q70 37 76 40 Q70 43 62 44Z" fill={Palette.BRAND_BLUE} />
      </>
    );
  }

  /** Render the child on the left, in yellow with a red backpack. */
  private renderLeftChild() {
    return (
      <g>
        <GroundShadow cx={120} cy={114} rx={10.4} ry={2.3} />
        <Legs xs={[114.3, 121]} y={102.5} width={4.8} height={10.4} rx={2.4} color={Palette.CHILD_TROUSERS} />
        <rect x="106.7" y="87.3" width="7.6" height="14.2" rx="3.3" fill={Palette.RED_BACKPACK} />
        <Arm fromX={125.7} fromY={90.2} toX={131} toY={88} thickness={4.3} sleeveColor={Palette.SCHOOL_YELLOW} handRadius={2.5} skinColor={Palette.DEEP_SKIN} />
        <rect x="111.5" y="85.5" width="17.1" height="19" rx="7.6" fill={Palette.SCHOOL_YELLOW} />
        <Face
          headX={120} headY={77.8} headRadius={9} skinColor={Palette.DEEP_SKIN}
          hairPath="M111 77.4 A9 9 0 0 1 129 77.4 Q124.1 72.9 120 73.8 Q115.9 72.9 111 77.4Z"
          hairColor={Palette.BLACK_HAIR}
          eyeXs={[117.2, 122.8]} eyeY={79.3} eyeRadius={1.2}
          cheekXs={[115.2, 124.8]} cheekY={82.1} cheekRadius={1.6}
          smilePath="M117.8 82.2 Q120 84.5 122.2 82.2" smileWidth={0.9}
        />
      </g>
    );
  }

  /** Render the child on the right, in green with a blue backpack. */
  private renderRightChild() {
    return (
      <g>
        <GroundShadow cx={182} cy={114} rx={10.4} ry={2.3} />
        <Legs xs={[176.3, 182.9]} y={102.5} width={4.8} height={10.4} rx={2.4} color={Palette.CHILD_TROUSERS} />
        <rect x="187.7" y="87.3" width="7.6" height="14.2" rx="3.3" fill={Palette.BRAND_BLUE} />
        <Arm fromX={176.3} fromY={90.2} toX={171} toY={88} thickness={4.3} sleeveColor={Palette.GREEN_SHIRT} handRadius={2.5} skinColor={Palette.LIGHT_SKIN} />
        <rect x="173.4" y="85.5" width="17.1" height="19" rx="7.6" fill={Palette.GREEN_SHIRT} />
        <Face
          headX={182} headY={77.8} headRadius={9} skinColor={Palette.LIGHT_SKIN}
          hairPath="M173 77.4 A9 9 0 0 1 191 77.4 Q186.1 72.9 182 73.8 Q177.9 72.9 173 77.4Z"
          hairColor={Palette.BROWN_HAIR}
          eyeXs={[179.2, 184.8]} eyeY={79.3} eyeRadius={1.2}
          cheekXs={[177.2, 186.8]} cheekY={82.1} cheekRadius={1.6}
          smilePath="M179.8 82.2 Q182 84.5 184.2 82.2" smileWidth={0.9}
        />
      </g>
    );
  }

  /** Render the route monitor between the children, holding a hand of each. */
  private renderMonitor() {
    return (
      <g>
        <GroundShadow cx={151} cy={114} rx={14.2} ry={2.8} />
        <Legs xs={[143.4, 152.9]} y={94} width={5.7} height={19} rx={2.8} color={Palette.NAVY} />
        <Arm fromX={142.4} fromY={73.1} toX={132} toY={88} thickness={5.7} sleeveColor={Palette.TUTOR_PURPLE} handRadius={3} skinColor={Palette.MONITOR_SKIN} />
        <Arm fromX={159.6} fromY={73.1} toX={170} toY={88} thickness={5.7} sleeveColor={Palette.TUTOR_PURPLE} handRadius={3} skinColor={Palette.MONITOR_SKIN} />
        <rect x="139.6" y="67.4" width="22.8" height="32.3" rx="10.4" fill={Palette.TUTOR_PURPLE} />
        <rect x="142.4" y="70.2" width="17.1" height="26.6" rx="7.6" fill={Palette.SAFETY_VEST} />
        <rect x="142.4" y="81.7" width="17.1" height="2.8" fill={Palette.VEST_STRIPE} />
        <Face
          headX={151} headY={56} headRadius={11.4} skinColor={Palette.MONITOR_SKIN}
          hairPath="M139.6 55.5 A11.4 11.4 0 0 1 162.4 55.5 Q156.1 49.7 151 50.9 Q145.9 49.7 139.6 55.5Z"
          hairColor={Palette.MONITOR_HAIR}
          eyeXs={[147, 155]} eyeY={57.7} eyeRadius={1.4}
          cheekXs={[144.2, 157.8]} cheekY={61.2} cheekRadius={2.2}
          smilePath="M148.3 61.3 Q151 64.2 153.7 61.3" smileWidth={1.1}
        >
          <rect x="138.5" y="54.1" width="4.8" height="17.1" rx="2.4" fill={Palette.MONITOR_HAIR} />
          <rect x="158.8" y="54.1" width="4.8" height="17.1" rx="2.4" fill={Palette.MONITOR_HAIR} />
        </Face>
      </g>
    );
  }

  /** Render the island with the school, the children and the monitor. */
  render() {
    return (
      <Island label={this.props.label} marker={<NumberMarker number={this.props.number} />}>
        {this.renderSchool()}
        {this.renderLeftChild()}
        {this.renderRightChild()}
        {this.renderMonitor()}
      </Island>
    );
  }
}

/** Step 3: a tutor ticks the attendance list with a big pencil. */
class AttendanceIsland extends Component<IslandProps> {
  /** Render the tutor reaching towards the list. */
  private renderTutor() {
    return (
      <g>
        <GroundShadow cx={76} cy={114} rx={15} ry={3} />
        <Legs xs={[68, 78]} y={93} width={6} height={20} rx={3} color={Palette.NAVY} />
        <Arm fromX={67} fromY={71} toX={64} toY={94} thickness={6} sleeveColor={Palette.SKY_SHIRT} handRadius={3.2} skinColor={Palette.TAN_SKIN} />
        <Arm fromX={85} fromY={71} toX={104} toY={80} thickness={6} sleeveColor={Palette.SKY_SHIRT} handRadius={3.2} skinColor={Palette.TAN_SKIN} />
        <rect x="64" y="65" width="24" height="34" rx="11" fill={Palette.SKY_SHIRT} />
        <Face
          headX={76} headY={53} headRadius={12} skinColor={Palette.TAN_SKIN}
          hairPath="M64 52.5 A12 12 0 0 1 88 52.5 Q81.4 46.4 76 47.6 Q70.6 46.4 64 52.5Z"
          hairColor={Palette.BLACK_HAIR}
          eyeXs={[71.8, 80.2]} eyeY={54.8} eyeRadius={1.5}
          cheekXs={[68.8, 83.2]} cheekY={58.5} cheekRadius={2.3}
          smilePath="M73.2 58.6 Q76 61.6 78.8 58.6" smileWidth={1.2}
        />
      </g>
    );
  }

  /** Render the clipboard with two ticked rows and one pending, held by the tutor's hand. */
  private renderClipboard() {
    return (
      <>
        <rect x="102" y="34" width="60" height="74" rx="8" fill={Palette.WHITE} stroke={Palette.OUTLINE} strokeWidth="2" />
        <rect x="121" y="29" width="22" height="10" rx="4" fill={Palette.SKETCH_LINE} />
        {[54, 72].map((y) => (
          <g key={y}>
            <circle cx="114" cy={y} r="7" fill={Palette.CHECK_BACKGROUND} />
            <path d={`M110 ${y} l3 3 l6 -6`} stroke={Palette.CHECK_GREEN} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
        <circle cx="114" cy="90" r="6" fill="none" stroke={Palette.SKETCH_LINE} strokeWidth="2" />
        <path d="M127 54 H154 M127 72 H154 M127 90 H150" stroke={Palette.FAINT_LINE} strokeWidth="4" strokeLinecap="round" />
        <circle cx="104" cy="80" r="3.2" fill={Palette.TAN_SKIN} />
      </>
    );
  }

  /** Render the pencil leaning on the list. */
  private renderPencil() {
    return (
      <path d="M172 28 L178 22 L184 28 L158 90 L151 93 L152 86Z" fill={Palette.SCHOOL_YELLOW} stroke={Palette.AMBER_OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
    );
  }

  /** Render the island with the tutor, the clipboard and the pencil. */
  render() {
    return (
      <Island label={this.props.label} marker={<NumberMarker number={this.props.number} />}>
        {this.renderTutor()}
        {this.renderClipboard()}
        {this.renderPencil()}
      </Island>
    );
  }
}

/** Step 4: a parent holds a phone that shows a school bus notification while a bell rings. */
class NotificationIsland extends Component<IslandProps> {
  /** Render the parent holding up the phone. */
  private renderParent() {
    return (
      <g>
        <GroundShadow cx={72} cy={114} rx={15} ry={3} />
        <Legs xs={[64, 74]} y={93} width={6} height={20} rx={3} color={Palette.NAVY} />
        <Arm fromX={63} fromY={71} toX={60} toY={94} thickness={6} sleeveColor={Palette.GREEN_SHIRT} handRadius={3.2} skinColor={Palette.LIGHT_SKIN} />
        <Arm fromX={81} fromY={71} toX={104} toY={78} thickness={6} sleeveColor={Palette.GREEN_SHIRT} handRadius={3.2} skinColor={Palette.LIGHT_SKIN} />
        <rect x="60" y="65" width="24" height="34" rx="11" fill={Palette.GREEN_SHIRT} />
        <Face
          headX={72} headY={53} headRadius={12} skinColor={Palette.LIGHT_SKIN}
          hairPath="M60 52.5 A12 12 0 0 1 84 52.5 Q77.4 46.4 72 47.6 Q66.6 46.4 60 52.5Z"
          hairColor={Palette.BROWN_HAIR}
          eyeXs={[67.8, 76.2]} eyeY={54.8} eyeRadius={1.5}
          cheekXs={[64.8, 79.2]} cheekY={58.5} cheekRadius={2.3}
          smilePath="M69.2 58.6 Q72 61.6 74.8 58.6" smileWidth={1.2}
        />
      </g>
    );
  }

  /** Render the phone with the bus notification, the parent's hand and the unread dot. */
  private renderPhone() {
    return (
      <>
        <rect x="104" y="20" width="52" height="90" rx="14" fill={Palette.NAVY} />
        <rect x="109" y="30" width="42" height="70" rx="8" fill={Palette.PHONE_SCREEN} />
        <rect x="112" y="38" width="36" height="26" rx="8" fill={Palette.WHITE} stroke={Palette.BRAND_BLUE} strokeWidth="2" />
        <rect x="116" y="44" width="12" height="12" rx="4" fill={Palette.SCHOOL_YELLOW} />
        <path d="M132 47 H144 M132 54 H140" stroke={Palette.SKETCH_LINE} strokeWidth="2.5" strokeLinecap="round" />
        <rect x="112" y="70" width="36" height="9" rx="4.5" fill={Palette.PHONE_BAR} />
        <rect x="112" y="84" width="26" height="9" rx="4.5" fill={Palette.PHONE_BAR} />
        <circle cx="104" cy="78" r="3.2" fill={Palette.LIGHT_SKIN} />
        <circle cx="155" cy="22" r="7" fill={Palette.ALERT_RED} />
      </>
    );
  }

  /** Render the ringing bell beside the phone. */
  private renderBell() {
    return (
      <>
        <path d="M170 46 Q169 26 180 26 Q191 26 190 46 Z" fill={Palette.BELL} stroke={Palette.AMBER_OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="180" cy="49" r="3" fill={Palette.AMBER_OUTLINE} />
        <path d="M165 28 Q161 37 165 46 M195 28 Q199 37 195 46" stroke={Palette.BELL_RING} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </>
    );
  }

  /** Render the island with the parent, the phone and the bell. */
  render() {
    return (
      <Island label={this.props.label} marker={<NumberMarker number={this.props.number} />}>
        {this.renderParent()}
        {this.renderPhone()}
        {this.renderBell()}
      </Island>
    );
  }
}

/** Step 5: a child arrives home, the mother welcomes them and an arrival notification pops up. */
class ArrivalIsland extends Component<IslandProps> {
  /** Render the house with its green roof. */
  private renderHouse() {
    return (
      <>
        <rect x="136" y="70" width="58" height="42" rx="6" fill={Palette.WHITE} stroke={Palette.SKETCH_LINE} strokeWidth="1.5" />
        <path d="M128 74 Q165 38 202 74Z" fill={Palette.HOME_GREEN} />
        <rect x="168" y="88" width="14" height="24" rx="7" fill={Palette.BRAND_BLUE} />
        <rect x="144" y="80" width="12" height="11" rx="3" fill={Palette.WINDOW} stroke={Palette.SKETCH_LINE} strokeWidth="1" />
      </>
    );
  }

  /** Render the child reaching for the mother's hand. */
  private renderChild() {
    return (
      <g>
        <GroundShadow cx={84} cy={114} rx={10.4} ry={2.3} />
        <Legs xs={[78.3, 85]} y={102.5} width={4.8} height={10.4} rx={2.4} color={Palette.CHILD_TROUSERS} />
        <rect x="70.7" y="87.3" width="7.6" height="14.2" rx="3.3" fill={Palette.BRAND_BLUE} />
        <Arm fromX={89.7} fromY={90.2} toX={96} toY={86} thickness={4.3} sleeveColor={Palette.SCHOOL_YELLOW} handRadius={2.5} skinColor={Palette.DEEP_SKIN} />
        <rect x="75.5" y="85.5" width="17.1" height="19" rx="7.6" fill={Palette.SCHOOL_YELLOW} />
        <Face
          headX={84} headY={77.8} headRadius={9} skinColor={Palette.DEEP_SKIN}
          hairPath="M75 77.4 A9 9 0 0 1 93 77.4 Q88.1 72.9 84 73.8 Q79.9 72.9 75 77.4Z"
          hairColor={Palette.BLACK_HAIR}
          eyeXs={[81.2, 86.8]} eyeY={79.3} eyeRadius={1.2}
          cheekXs={[79.2, 88.8]} cheekY={82.1} cheekRadius={1.6}
          smilePath="M81.8 82.2 Q84 84.5 86.2 82.2" smileWidth={0.9}
        />
      </g>
    );
  }

  /** Render the mother welcoming the child, with a heart between them. */
  private renderMother() {
    return (
      <>
        <g>
          <GroundShadow cx={116} cy={114} rx={15} ry={3} />
          <Legs xs={[108, 118]} y={93} width={6} height={20} rx={3} color={Palette.NAVY} />
          <Arm fromX={107} fromY={71} toX={97} toY={85} thickness={6} sleeveColor={Palette.PINK_SHIRT} handRadius={3.2} skinColor={Palette.DEEP_SKIN} />
          <Arm fromX={125} fromY={71} toX={128} toY={92} thickness={6} sleeveColor={Palette.PINK_SHIRT} handRadius={3.2} skinColor={Palette.DEEP_SKIN} />
          <rect x="104" y="65" width="24" height="34" rx="11" fill={Palette.PINK_SHIRT} />
          <Face
            headX={116} headY={53} headRadius={12} skinColor={Palette.DEEP_SKIN}
            hairPath="M104 52.5 A12 12 0 0 1 128 52.5 Q121.4 46.4 116 47.6 Q110.6 46.4 104 52.5Z"
            hairColor={Palette.BLACK_HAIR}
            eyeXs={[111.8, 120.2]} eyeY={54.8} eyeRadius={1.5}
            cheekXs={[108.8, 123.2]} cheekY={58.5} cheekRadius={2.3}
            smilePath="M113.2 58.6 Q116 61.6 118.8 58.6" smileWidth={1.2}
          >
            <rect x="102.8" y="51" width="5" height="18" rx="2.5" fill={Palette.BLACK_HAIR} />
            <rect x="124.2" y="51" width="5" height="18" rx="2.5" fill={Palette.BLACK_HAIR} />
          </Face>
        </g>
        <path d="M100 60 C95 53 104 50 100 57 C104 50 113 53 100 65Z" fill={Palette.HEART} transform="translate(-6 -12)" />
      </>
    );
  }

  /** Render the arrival notification bubble with its check mark. */
  private renderNotification() {
    return (
      <>
        <rect x="62" y="8" width="64" height="30" rx="12" fill={Palette.WHITE} stroke={Palette.CHECK_GREEN} strokeWidth="2" />
        <circle cx="78" cy="23" r="8" fill={Palette.CHECK_GREEN} />
        <path d="M74 23 l3 3 l5 -6" stroke={Palette.WHITE} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M92 19 H118 M92 27 H110" stroke={Palette.SKETCH_LINE} strokeWidth="2.5" strokeLinecap="round" />
      </>
    );
  }

  /** Render the island with the house, the child, the mother and the notification, marked with the treasure X. */
  render() {
    return (
      <Island label={this.props.label} marker={<TreasureMarker />}>
        {this.renderHouse()}
        {this.renderChild()}
        {this.renderMother()}
        {this.renderNotification()}
      </Island>
    );
  }
}

/** The island illustration of each process step, in the same order as the steps. */
export class ProcessIslands {
  static readonly IN_ORDER: readonly ComponentType<IslandProps>[] = [
    RegistrationIsland,
    PickUpIsland,
    AttendanceIsland,
    NotificationIsland,
    ArrivalIsland,
  ];
}
