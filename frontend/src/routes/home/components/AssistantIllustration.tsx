import { Component, type ReactNode } from "react";
import {
  AssistantBubbleDelays,
  AssistantIllustrationSymbols,
  AssistantIllustrationPalette as Palette,
  RobotWave,
} from "@/routes/home/constants";
import { Animation } from "@/shared/animations/Animation";
import LocalizedComponent from "@/shared/language/LocalizedComponent";
import {
  Arm,
  Face,
  GroundShadow,
  Legs,
} from "@/routes/home/components/StorybookParts";

/** The props of Person: where they stand, their colors and where each hand reaches, relative to x. */
interface PersonProps {
  x: number;
  shirtColor: string;
  skinColor: string;
  hairColor: string;
  leftHand: readonly [number, number];
  rightHand: readonly [number, number];
  /** Hair accessories, such as a bun, drawn relative to x. */
  hairAccessory?: ReactNode;
  /** Clothing details drawn over the shirt, relative to x. */
  children?: ReactNode;
}

/** A person who talks to the assistant, drawn around a vertical axis at x. */
class Person extends Component<PersonProps> {
  /** Render the shadow, the legs and the arms, then the shirt, its details and the face. */
  render() {
    const {
      x, shirtColor, skinColor, hairColor, leftHand, rightHand, hairAccessory, children,
    } = this.props;
    return (
      <g transform={`translate(${x} 0)`}>
        <GroundShadow cx={0} cy={363.7} rx={25.5} ry={5.1} />
        <Legs xs={[-13.6, 3.4]} y={328} width={10.2} height={34} rx={5.1} color={Palette.NAVY} />
        <Arm fromX={-15.3} fromY={290.6} toX={leftHand[0]} toY={leftHand[1]} thickness={10.2} sleeveColor={shirtColor} handRadius={5.4} skinColor={skinColor} />
        <Arm fromX={15.3} fromY={290.6} toX={rightHand[0]} toY={rightHand[1]} thickness={10.2} sleeveColor={shirtColor} handRadius={5.4} skinColor={skinColor} />
        <rect x="-20.4" y="280.4" width="40.8" height="57.8" rx="18.7" fill={shirtColor} />
        {children}
        <Face
          headX={0} headY={260} headRadius={20.4} skinColor={skinColor}
          hairPath="M-20.4 259.1 A20.4 20.4 0 0 1 20.4 259.1 Q9.2 248.8 0 250.8 Q-9.2 248.8 -20.4 259.1Z"
          hairColor={hairColor}
          eyeXs={[-7.1, 7.1]} eyeY={263.1} eyeRadius={2.5}
          cheekXs={[-12.2, 12.2]} cheekY={269.4} cheekRadius={3.9}
          smilePath="M-4.8 269.5 Q0 274.6 4.8 269.5" smileWidth={2}
        >
          {hairAccessory}
        </Face>
      </g>
    );
  }
}

/** Storybook drawing of a friendly robot that answers a father, a route monitor and a route administrator. */
export default class AssistantIllustration extends LocalizedComponent {
  /** Render the rounded backdrop and the floor. */
  private renderBackdrop() {
    return (
      <>
        <rect x="0" y="0" width="520" height="420" rx="28" fill={Palette.BACKDROP} />
        <ellipse cx="260" cy="372" rx="240" ry="34" fill={Palette.FLOOR} />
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
          <Arm fromX={209} fromY={262} toX={177} toY={228} thickness={16} sleeveColor={Palette.SCHOOL_YELLOW} handRadius={11} skinColor={Palette.LIGHT_YELLOW} />
        </g>
        <Arm fromX={311} fromY={268} toX={339} toY={301} thickness={16} sleeveColor={Palette.SCHOOL_YELLOW} handRadius={11} skinColor={Palette.LIGHT_YELLOW} />
        <rect x="205" y="228" width="110" height="100" rx="36" fill={Palette.SCHOOL_YELLOW} />
        <rect x="230" y="258" width="60" height="42" rx="14" fill={Palette.CHEST_MAP} />
        <path d="M240 286 Q252 268 262 280 T282 272" stroke={Palette.MAP_ROUTE} strokeWidth="3" strokeDasharray="4 5" strokeLinecap="round" fill="none" />
        <circle cx="240" cy="286" r="4" fill={Palette.BRAND_BLUE} />
        <circle cx="282" cy="272" r="4" fill={Palette.GREEN} />
      </>
    );
  }

  /** Render the robot's head: the antenna, the ears and the smiling screen. */
  private renderRobotHead() {
    return (
      <>
        <path d="M260 132 V110" stroke={Palette.NAVY} strokeWidth="4" strokeLinecap="round" />
        <circle cx="260" cy="104" r="9" fill={Palette.ANTENNA_RED} />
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
        <path d="M346 128 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" fill={Palette.LIGHT_YELLOW} />
        <path d="M168 142 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill={Palette.SPARKLE_BLUE} />
      </>
    );
  }

  /** Render the father, with a phone in his raised hand. */
  private renderFather() {
    return (
      <>
        <Person
          x={88} shirtColor={Palette.FATHER_SHIRT} skinColor={Palette.FATHER_SKIN} hairColor={Palette.FATHER_HAIR}
          leftHand={[-22, 322]} rightHand={[40, 270]}
        />
        <rect x="120" y="246" width="18" height="30" rx="5" fill={Palette.NAVY} />
        <rect x="123" y="250" width="12" height="20" rx="2" fill={Palette.SCREEN_BLUE} />
        <circle cx="128" cy="270" r="5.4" fill={Palette.FATHER_SKIN} />
      </>
    );
  }

  /** Render the route monitor in a safety vest, raising a hand to ask. */
  private renderMonitor() {
    return (
      <Person
        x={400} shirtColor={Palette.MONITOR_UNIFORM} skinColor={Palette.MONITOR_SKIN} hairColor={Palette.MONITOR_HAIR}
        leftHand={[-36, 262]} rightHand={[20, 322]}
        hairAccessory={<circle cx="15.3" cy="241.6" r="8.6" fill={Palette.MONITOR_HAIR} />}
      >
        <rect x="-15.3" y="285.5" width="30.6" height="47.6" rx="13.6" fill={Palette.SAFETY_VEST} />
        <rect x="-15.3" y="305.9" width="30.6" height="5.1" fill={Palette.VEST_STRIPE} />
      </Person>
    );
  }

  /** Render the route administrator, holding a clipboard with both hands. */
  private renderAdministrator() {
    return (
      <>
        <Person
          x={470} shirtColor={Palette.ADMIN_SHIRT} skinColor={Palette.ADMIN_SKIN} hairColor={Palette.ADMIN_HAIR}
          leftHand={[-14, 312]} rightHand={[16, 312]}
        >
          <rect x="-5.1" y="290.6" width="10.2" height="13.6" rx="2.5" fill={Palette.WHITE} />
        </Person>
        <rect x="448" y="298" width="44" height="30" rx="5" fill={Palette.WHITE} stroke={Palette.CLIPBOARD_OUTLINE} strokeWidth="2" />
        <path d="M455 308 H484 M455 316 H476" stroke={Palette.CLIPBOARD_LINE} strokeWidth="3" strokeLinecap="round" />
      </>
    );
  }

  /** Render the father's bubble, with a question mark. */
  private renderQuestionBubble() {
    return (
      <g {...Animation.popIn({ delay: AssistantBubbleDelays.QUESTION })}>
        <rect x="44" y="160" width="76" height="46" rx="18" fill={Palette.WHITE} stroke={Palette.BRAND_BLUE} strokeWidth="2.5" />
        <path d="M86 205 L96 222 L100 205Z" fill={Palette.WHITE} stroke={Palette.BRAND_BLUE} strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="85" y="200" width="16" height="6" fill={Palette.WHITE} />
        <text x="82" y="194" textAnchor="middle" fontFamily="Lexend Variable, sans-serif" fontWeight="700" fontSize="28" fill={Palette.BRAND_BLUE}>{AssistantIllustrationSymbols.QUESTION_MARK}</text>
      </g>
    );
  }

  /** Render the robot's bubble, with the three dots of an answer being written. */
  private renderTypingBubble() {
    return (
      <g {...Animation.popIn({ delay: AssistantBubbleDelays.TYPING })}>
        <rect x="330" y="62" width="78" height="42" rx="18" fill={Palette.BRAND_BLUE} />
        <path d="M344 102 L336 118 L356 103Z" fill={Palette.BRAND_BLUE} />
        {[352, 369, 386].map((x) => (
          <circle key={x} cx={x} cy="83" r="5" fill={Palette.WHITE} />
        ))}
      </g>
    );
  }

  /** Render the administrator's bubble, with the check mark of a solved question. */
  private renderAnsweredBubble() {
    return (
      <g {...Animation.popIn({ delay: AssistantBubbleDelays.ANSWERED })}>
        <rect x="446" y="168" width="58" height="42" rx="18" fill={Palette.WHITE} stroke={Palette.GREEN} strokeWidth="2.5" />
        <path d="M462 209 L458 226 L476 209Z" fill={Palette.WHITE} stroke={Palette.GREEN} strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="461" y="204" width="17" height="6" fill={Palette.WHITE} />
        <path d="M463 189 l8 8 l15 -15" stroke={Palette.GREEN} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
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
