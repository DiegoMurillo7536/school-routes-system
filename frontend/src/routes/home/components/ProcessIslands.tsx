import { Component, type ComponentType, type ReactNode } from "react";
import {
  ProcessIslandPeople as People,
  ProcessIslandPop,
} from "@/routes/home/constants";
import { Animation } from "@/shared/animations/Animation";
import Badge from "@/shared/drawings/Badge";
import Island from "@/shared/drawings/Island";
import Person from "@/shared/drawings/Person";
import SafetyVest from "@/shared/drawings/SafetyVest";
import SpeechBubble from "@/shared/drawings/SpeechBubble";
import { DrawingFont, DrawingPalette as Palette } from "@/shared/drawings/constants";

/** The props of every island illustration: its accessible name, its step number and how long it waits before it pops in, in seconds. */
export interface IslandProps {
  label: string;
  number: number;
  delay: number;
}

/** The props of IslandFrame: its accessible name, how long it waits before it pops in, in seconds, the marker in its corner and the scene drawn on it. */
interface IslandFrameProps {
  label: string;
  delay: number;
  marker: ReactNode;
  children: ReactNode;
}

/** A small sandy island with a grassy top, drawn as an accessible image with a scene and a corner marker. */
class IslandFrame extends Component<IslandFrameProps> {
  /** Render the island, then the scene and the marker on top, all in the coordinates of the image. */
  render() {
    const { label, delay, marker, children } = this.props;
    return (
      <svg {...Animation.popIn({ delay, fromScale: ProcessIslandPop.FROM_SCALE })} viewBox="0 0 220 150" role="img" aria-label={label} className="h-auto w-full max-w-[220px]">
        <Island x={110} y={115} sandColor={Palette.ISLAND_SAND} grassColor={Palette.ISLAND_GRASS} tuftColor={Palette.LEAF_GREEN} />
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
        <text x="26" y="33" textAnchor="middle" fontFamily={DrawingFont.FAMILY} fontWeight="700" fontSize="20" fill={Palette.WHITE}>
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
        <circle cx="26" cy="26" r="20" fill={Palette.DEEP_GREEN} />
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
        <path d="M185 19 H202 M185 27 H199 M185 35 H194" stroke={Palette.SLATE} strokeWidth="3" strokeLinecap="round" />
      </>
    );
  }

  /** Render the tutor on the left, in purple with long black hair. */
  private renderLeftTutor() {
    return (
      <Person
        x={76} y={People.GROUND_Y} scale={People.SMALLER_ADULT_SCALE}
        skinColor={Palette.DEEP_SKIN} hairColor={Palette.BLACK_HAIR} shirtColor={Palette.PURPLE_SHIRT} trousersColor={Palette.NAVY}
        leftHand={[-12.6, -23.2]} hairStyle="long" wearing={<Badge />}
      />
    );
  }

  /** Render the tutor on the right, in sky blue with a bun. */
  private renderRightTutor() {
    return (
      <Person
        x={144} y={People.GROUND_Y} scale={People.SMALLER_ADULT_SCALE}
        skinColor={Palette.LIGHT_SKIN} hairColor={Palette.BROWN_HAIR} shirtColor={Palette.SKY_BLUE_SHIRT} trousersColor={Palette.NAVY}
        rightHand={[12.6, -23.2]} hairStyle="bun" wearing={<Badge />}
      />
    );
  }

  /** Render the route monitor in the middle, in a safety vest, standing a little closer than the tutors. */
  private renderMonitor() {
    return (
      <Person
        x={110} y={116}
        skinColor={Palette.MEDIUM_SKIN} hairColor={Palette.DARK_BROWN_HAIR} shirtColor={Palette.BRAND_BLUE} trousersColor={Palette.NAVY}
        leftHand={[-14, -24]} rightHand={[14, -24]} wearing={<SafetyVest />}
      />
    );
  }

  /** Render the island with the card and the three people. */
  render() {
    return (
      <IslandFrame label={this.props.label} delay={this.props.delay} marker={<NumberMarker number={this.props.number} />}>
        {this.renderCard()}
        {this.renderLeftTutor()}
        {this.renderRightTutor()}
        {this.renderMonitor()}
      </IslandFrame>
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
        <rect x="56" y="90" width="13" height="22" rx="6" fill={Palette.WOOD_BROWN} />
        <rect x="40" y="80" width="10" height="9" rx="3" fill={Palette.PALE_SKY_BLUE} />
        <rect x="74" y="80" width="10" height="9" rx="3" fill={Palette.PALE_SKY_BLUE} />
        <path d="M62 54 V36" stroke={Palette.DARK_SLATE} strokeWidth="2" />
        <path d="M62 36 Q70 37 76 40 Q70 43 62 44Z" fill={Palette.BRAND_BLUE} />
      </>
    );
  }

  /** Render the child on the left, in yellow with a red backpack. */
  private renderLeftChild() {
    return (
      <Person
        figure="child" x={120} y={People.GROUND_Y}
        skinColor={Palette.DEEP_SKIN} hairColor={Palette.BLACK_HAIR} shirtColor={Palette.SCHOOL_YELLOW} trousersColor={Palette.CHILD_TROUSERS}
        rightHand={[11, -26]} backpack={{ color: Palette.BRIGHT_RED, side: "left" }}
      />
    );
  }

  /** Render the child on the right, in green with a blue backpack. */
  private renderRightChild() {
    return (
      <Person
        figure="child" x={182} y={People.GROUND_Y}
        skinColor={Palette.LIGHT_SKIN} hairColor={Palette.BROWN_HAIR} shirtColor={Palette.GREEN_SHIRT} trousersColor={Palette.CHILD_TROUSERS}
        leftHand={[-11, -26]} backpack={{ color: Palette.BRAND_BLUE, side: "right" }}
      />
    );
  }

  /** Render the route monitor between the children, holding a hand of each. */
  private renderMonitor() {
    return (
      <Person
        x={151} y={People.GROUND_Y} scale={People.SMALLER_ADULT_SCALE}
        skinColor={Palette.MEDIUM_SKIN} hairColor={Palette.DARK_BROWN_HAIR} shirtColor={Palette.PURPLE_SHIRT} trousersColor={Palette.NAVY}
        leftHand={[-20, -27.4]} rightHand={[20, -27.4]} hairStyle="long" wearing={<SafetyVest />}
      />
    );
  }

  /** Render the island with the school, the children and the monitor. */
  render() {
    return (
      <IslandFrame label={this.props.label} delay={this.props.delay} marker={<NumberMarker number={this.props.number} />}>
        {this.renderSchool()}
        {this.renderLeftChild()}
        {this.renderRightChild()}
        {this.renderMonitor()}
      </IslandFrame>
    );
  }
}

/** Step 3: a tutor ticks the attendance list with a big pencil. */
class AttendanceIsland extends Component<IslandProps> {
  /** Render the tutor reaching towards the list. */
  private renderTutor() {
    return (
      <Person
        x={76} y={People.GROUND_Y}
        skinColor={Palette.TAN_SKIN} hairColor={Palette.BLACK_HAIR} shirtColor={Palette.SKY_BLUE_SHIRT} trousersColor={Palette.NAVY}
        leftHand={[-12, -20]} rightHand={[28, -34]}
      />
    );
  }

  /** Render the clipboard with two ticked rows and one pending, held by the tutor's hand. */
  private renderClipboard() {
    return (
      <>
        <rect x="102" y="34" width="60" height="74" rx="8" fill={Palette.WHITE} stroke={Palette.DARK_SLATE} strokeWidth="2" />
        <rect x="121" y="29" width="22" height="10" rx="4" fill={Palette.SLATE} />
        {[54, 72].map((y) => (
          <g key={y}>
            <circle cx="114" cy={y} r="7" fill={Palette.CHECK_BACKGROUND} />
            <path d={`M110 ${y} l3 3 l6 -6`} stroke={Palette.CHECK_GREEN} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
        <circle cx="114" cy="90" r="6" fill="none" stroke={Palette.SLATE} strokeWidth="2" />
        <path d="M127 54 H154 M127 72 H154 M127 90 H150" stroke={Palette.LIGHT_SLATE} strokeWidth="4" strokeLinecap="round" />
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
      <IslandFrame label={this.props.label} delay={this.props.delay} marker={<NumberMarker number={this.props.number} />}>
        {this.renderTutor()}
        {this.renderClipboard()}
        {this.renderPencil()}
      </IslandFrame>
    );
  }
}

/** Step 4: a parent holds a phone that shows a school bus notification while a bell rings. */
class NotificationIsland extends Component<IslandProps> {
  /** Render the parent holding up the phone. */
  private renderParent() {
    return (
      <Person
        x={72} y={People.GROUND_Y}
        skinColor={Palette.LIGHT_SKIN} hairColor={Palette.BROWN_HAIR} shirtColor={Palette.GREEN_SHIRT} trousersColor={Palette.NAVY}
        leftHand={[-12, -20]} rightHand={[32, -36]}
      />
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
        <path d="M132 47 H144 M132 54 H140" stroke={Palette.SLATE} strokeWidth="2.5" strokeLinecap="round" />
        <rect x="112" y="70" width="36" height="9" rx="4.5" fill={Palette.PHONE_TEXT_BAR} />
        <rect x="112" y="84" width="26" height="9" rx="4.5" fill={Palette.PHONE_TEXT_BAR} />
        <circle cx="104" cy="78" r="3.2" fill={Palette.LIGHT_SKIN} />
        <circle cx="155" cy="22" r="7" fill={Palette.DEEP_RED} />
      </>
    );
  }

  /** Render the ringing bell beside the phone. */
  private renderBell() {
    return (
      <>
        <path d="M170 46 Q169 26 180 26 Q191 26 190 46 Z" fill={Palette.SUN_YELLOW} stroke={Palette.AMBER_OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="180" cy="49" r="3" fill={Palette.AMBER_OUTLINE} />
        <path d="M165 28 Q161 37 165 46 M195 28 Q199 37 195 46" stroke={Palette.BELL_RING} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </>
    );
  }

  /** Render the island with the parent, the phone and the bell. */
  render() {
    return (
      <IslandFrame label={this.props.label} delay={this.props.delay} marker={<NumberMarker number={this.props.number} />}>
        {this.renderParent()}
        {this.renderPhone()}
        {this.renderBell()}
      </IslandFrame>
    );
  }
}

/** Step 5: a child arrives home, the mother welcomes them and an arrival notification pops up. */
class ArrivalIsland extends Component<IslandProps> {
  /** Render the house with its green roof. */
  private renderHouse() {
    return (
      <>
        <rect x="136" y="70" width="58" height="42" rx="6" fill={Palette.WHITE} stroke={Palette.SLATE} strokeWidth="1.5" />
        <path d="M128 74 Q165 38 202 74Z" fill={Palette.DEEP_GREEN} />
        <rect x="168" y="88" width="14" height="24" rx="7" fill={Palette.BRAND_BLUE} />
        <rect x="144" y="80" width="12" height="11" rx="3" fill={Palette.PALE_SKY_BLUE} stroke={Palette.SLATE} strokeWidth="1" />
      </>
    );
  }

  /** Render the child reaching for the mother's hand. */
  private renderChild() {
    return (
      <Person
        figure="child" x={84} y={People.GROUND_Y}
        skinColor={Palette.DEEP_SKIN} hairColor={Palette.BLACK_HAIR} shirtColor={Palette.SCHOOL_YELLOW} trousersColor={Palette.CHILD_TROUSERS}
        rightHand={[12, -28]} backpack={{ color: Palette.BRAND_BLUE, side: "left" }}
      />
    );
  }

  /** Render the mother welcoming the child, with a heart between them. */
  private renderMother() {
    return (
      <>
        <Person
          x={116} y={People.GROUND_Y}
          skinColor={Palette.DEEP_SKIN} hairColor={Palette.BLACK_HAIR} shirtColor={Palette.PINK_SHIRT} trousersColor={Palette.NAVY}
          leftHand={[-19, -29]} rightHand={[12, -22]} hairStyle="long"
        />
        <path d="M100 60 C95 53 104 50 100 57 C104 50 113 53 100 65Z" fill={Palette.BRIGHT_RED} transform="translate(-6 -12)" />
      </>
    );
  }

  /** Render the arrival notification bubble with its check mark. */
  private renderNotification() {
    return (
      <SpeechBubble x={62} y={8} width={64} height={30} color={Palette.CHECK_GREEN} outlined cornerRadius={12} borderWidth={2}>
        <circle cx="16" cy="15" r="8" fill={Palette.CHECK_GREEN} />
        <path d="M12 15 l3 3 l5 -6" stroke={Palette.WHITE} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M30 11 H56 M30 19 H48" stroke={Palette.SLATE} strokeWidth="2.5" strokeLinecap="round" />
      </SpeechBubble>
    );
  }

  /** Render the island with the house, the child, the mother and the notification, marked with the treasure X. */
  render() {
    return (
      <IslandFrame label={this.props.label} delay={this.props.delay} marker={<TreasureMarker />}>
        {this.renderHouse()}
        {this.renderChild()}
        {this.renderMother()}
        {this.renderNotification()}
      </IslandFrame>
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
