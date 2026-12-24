import {
  AssistantBubbleDelays,
  AssistantIllustrationSymbols,
  AssistantPeople,
  RobotWave,
} from "@/routes/home/constants";
import { Animation } from "@/shared/animations/Animation";
import Badge from "@/shared/drawings/Badge";
import Person from "@/shared/drawings/Person";
import { Arm, GroundShadow, Legs } from "@/shared/drawings/PersonParts";
import SafetyVest from "@/shared/drawings/SafetyVest";
import SpeechBubble from "@/shared/drawings/SpeechBubble";
import { DrawingFont, DrawingPalette as Palette } from "@/shared/drawings/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** Storybook drawing of a friendly robot that answers a father, a route monitor and a route administrator. */
export default class AssistantIllustration extends LocalizedComponent {
  /** Render the rounded backdrop and the floor. */
  private renderBackdrop() {
    return (
      <>
        <rect x="0" y="0" width="520" height="420" rx="28" fill={Palette.ASSISTANT_BACKDROP} />
        <ellipse cx="260" cy="372" rx="240" ry="34" fill={Palette.LIGHT_INDIGO} />
      </>
    );
  }

  /** Render the robot's legs, arms and body, with a small route map on its chest. */
  private renderRobotBody() {
    return (
      <>
        <GroundShadow cx={260} cy={364} rx={72} ry={9} />
        <Legs xs={[232, 270]} y={318} width={18} height={44} rx={9} color={Palette.NAVY} />
        <g {...Animation.wave(RobotWave.OPTIONS)}>
          <Arm fromX={209} fromY={262} toX={177} toY={228} thickness={16} sleeveColor={Palette.SCHOOL_YELLOW} handRadius={11} skinColor={Palette.SUN_YELLOW} />
        </g>
        <Arm fromX={311} fromY={268} toX={339} toY={301} thickness={16} sleeveColor={Palette.SCHOOL_YELLOW} handRadius={11} skinColor={Palette.SUN_YELLOW} />
        <rect x="205" y="228" width="110" height="100" rx="36" fill={Palette.SCHOOL_YELLOW} />
        <rect x="230" y="258" width="60" height="42" rx="14" fill={Palette.ROBOT_CHEST_MAP} />
        <path d="M240 286 Q252 268 262 280 T282 272" stroke={Palette.DEEP_RED} strokeWidth="3" strokeDasharray="4 5" strokeLinecap="round" fill="none" />
        <circle cx="240" cy="286" r="4" fill={Palette.BRAND_BLUE} />
        <circle cx="282" cy="272" r="4" fill={Palette.DEEP_GREEN} />
      </>
    );
  }

  /** Render the robot's head: the antenna, the ears and the smiling screen. */
  private renderRobotHead() {
    return (
      <>
        <path d="M260 132 V110" stroke={Palette.NAVY} strokeWidth="4" strokeLinecap="round" />
        <circle cx="260" cy="104" r="9" fill={Palette.BRIGHT_RED} />
        <circle cx="198" cy="180" r="11" fill={Palette.BRAND_BLUE} />
        <circle cx="322" cy="180" r="11" fill={Palette.BRAND_BLUE} />
        <rect x="200" y="130" width="120" height="98" rx="40" fill={Palette.SCHOOL_YELLOW} />
        <rect x="216" y="146" width="88" height="66" rx="26" fill={Palette.NAVY} />
        {[243, 277].map((x) => (
          <g key={x} {...Animation.blink()}>
            <ellipse cx={x} cy="174" rx="7" ry="9" fill={Palette.SCREEN_BLUE} />
            <circle cx={x + 2} cy="171" r="2.4" fill={Palette.WHITE} />
          </g>
        ))}
        <path d="M247 193 Q260 204 273 193" stroke={Palette.SCREEN_BLUE} strokeWidth="4" strokeLinecap="round" fill="none" />
        <circle cx="227" cy="196" r="5" fill={Palette.CHEEK} />
        <circle cx="293" cy="196" r="5" fill={Palette.CHEEK} />
      </>
    );
  }

  /** Render the two sparkles beside the robot's head. */
  private renderSparkles() {
    return (
      <>
        <path d="M346 128 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" fill={Palette.SUN_YELLOW} />
        <path d="M168 142 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill={Palette.BLUE_SPARKLE} />
      </>
    );
  }

  /** Render the father, with a phone in his raised hand. */
  private renderFather() {
    return (
      <Person
        x={88} y={AssistantPeople.GROUND_Y} scale={AssistantPeople.SCALE}
        skinColor={Palette.LIGHT_SKIN} hairColor={Palette.BROWN_HAIR} shirtColor={Palette.GREEN_SHIRT} trousersColor={Palette.NAVY}
        leftHand={[-12.9, -24.5]} rightHand={[23.5, -55.1]}
        holding={
          <>
            <rect x="18.8" y="-69.2" width="10.6" height="17.6" rx="2.9" fill={Palette.NAVY} />
            <rect x="20.6" y="-66.9" width="7.1" height="11.8" rx="1.2" fill={Palette.SCREEN_BLUE} />
            <circle cx="23.5" cy="-55.1" r="3.2" fill={Palette.LIGHT_SKIN} />
          </>
        }
      />
    );
  }

  /** Render the route monitor in a safety vest, raising a hand to ask. */
  private renderMonitor() {
    return (
      <Person
        x={400} y={AssistantPeople.GROUND_Y} scale={AssistantPeople.SCALE}
        skinColor={Palette.MEDIUM_SKIN} hairColor={Palette.DARK_BROWN_HAIR} shirtColor={Palette.PURPLE_SHIRT} trousersColor={Palette.NAVY}
        leftHand={[-21.2, -59.8]} rightHand={[11.8, -24.5]}
        hairStyle="bun" wearing={<SafetyVest />}
      />
    );
  }

  /** Render the route administrator, holding a clipboard with both hands. */
  private renderAdministrator() {
    return (
      <Person
        x={470} y={AssistantPeople.GROUND_Y} scale={AssistantPeople.SCALE}
        skinColor={Palette.DEEP_SKIN} hairColor={Palette.BLACK_HAIR} shirtColor={Palette.SKY_BLUE_SHIRT} trousersColor={Palette.NAVY}
        leftHand={[-8.2, -30.4]} rightHand={[9.4, -30.4]}
        wearing={<Badge />}
        holding={
          <>
            <rect x="-12.9" y="-38.6" width="25.9" height="17.6" rx="2.9" fill={Palette.WHITE} stroke={Palette.DARK_SLATE} strokeWidth="1.2" />
            <path d="M-8.8 -32.8 H8.2 M-8.8 -28.1 H3.5" stroke={Palette.SLATE} strokeWidth="1.8" strokeLinecap="round" />
          </>
        }
      />
    );
  }

  /** Render the father's bubble, with a question mark. */
  private renderQuestionBubble() {
    return (
      <g {...Animation.popIn({ delay: AssistantBubbleDelays.QUESTION })}>
        <SpeechBubble x={44} y={160} width={76} height={46} color={Palette.BRAND_BLUE} outlined tail={{ fromX: 42, toX: 56, tip: [52, 62] }}>
          <text x="38" y="34" textAnchor="middle" fontFamily={DrawingFont.FAMILY} fontWeight="700" fontSize="28" fill={Palette.BRAND_BLUE}>{AssistantIllustrationSymbols.QUESTION_MARK}</text>
        </SpeechBubble>
      </g>
    );
  }

  /** Render the robot's bubble, with the three dots of an answer being written. */
  private renderTypingBubble() {
    return (
      <g {...Animation.popIn({ delay: AssistantBubbleDelays.TYPING })}>
        <SpeechBubble x={330} y={62} width={78} height={42} color={Palette.BRAND_BLUE} tail={{ fromX: 13.5, toX: 26, tip: [6, 56] }}>
          {[22, 39, 56].map((x) => (
            <circle key={x} cx={x} cy="21" r="5" fill={Palette.WHITE} />
          ))}
        </SpeechBubble>
      </g>
    );
  }

  /** Render the administrator's bubble, with the check mark of a solved question. */
  private renderAnsweredBubble() {
    return (
      <g {...Animation.popIn({ delay: AssistantBubbleDelays.ANSWERED })}>
        <SpeechBubble x={446} y={168} width={58} height={42} color={Palette.DEEP_GREEN} outlined tail={{ fromX: 16, toX: 30, tip: [12, 58] }}>
          <path d="M17 21 l8 8 l15 -15" stroke={Palette.DEEP_GREEN} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </SpeechBubble>
      </g>
    );
  }

  /** Render the illustration as an accessible image, back to front. */
  render() {
    return (
      <svg
        viewBox="0 0 520 420"
        role="img"
        aria-label={this.copy.assistantIllustrationName}
        className="block h-auto w-full"
      >
        {this.renderBackdrop()}
        {this.renderRobotBody()}
        {this.renderRobotHead()}
        {this.renderSparkles()}
        {this.renderFather()}
        {this.renderMonitor()}
        {this.renderAdministrator()}
        {this.renderQuestionBubble()}
        {this.renderTypingBubble()}
        {this.renderAnsweredBubble()}
      </svg>
    );
  }
}
