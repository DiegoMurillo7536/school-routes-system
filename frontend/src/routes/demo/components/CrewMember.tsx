import { Component, type ComponentProps } from "react";
import { CrewBubble } from "@/routes/demo/constants";
import { PaintedName } from "@/routes/demo/utils/PaintedName";
import { DrawingFont, DrawingPalette as Palette } from "@/shared/drawings/constants";
import Person from "@/shared/drawings/Person";
import { type PlacementProps } from "@/shared/drawings/PlacedPiece";
import SpeechBubble from "@/shared/drawings/SpeechBubble";

/** What the drawing of the person needs. */
interface CrewMemberProps {
  /** The middle of their window. */
  windowX: number;
  /** The left edge of their bubble. */
  bubbleX: number;
  /** The tail of their bubble, which points at them. */
  tail: ComponentProps<typeof SpeechBubble>["tail"];
  /** What they do in the bus, to say it above their name. */
  role: string;
  name: string;
  /** Their colors, their hair and their clothes. */
  look: Omit<ComponentProps<typeof Person>, keyof PlacementProps>;
}

/** A person at a window of the wide bus, who says their name, shortened if it is long, once they have one. */
export default class CrewMember extends Component<CrewMemberProps> {
  /** Render the bubble with what they do and their name, or nothing while the name is empty. */
  private renderBubble() {
    const { bubbleX, tail, role, name } = this.props;
    const paintedName = new PaintedName(name, "", CrewBubble);
    const middle = CrewBubble.WIDTH / 2;
    return paintedName.text && (
      <SpeechBubble x={bubbleX} y={18} width={CrewBubble.WIDTH} height={54} color={Palette.WHITE} cornerRadius={14} tail={tail}>
        <text x={middle} y="21" textAnchor="middle" fontFamily={DrawingFont.FAMILY} fontWeight="600" fontSize="14" fill={Palette.DARK_SLATE}>{role}</text>
        <text x={middle} y="43" textAnchor="middle" fontFamily={DrawingFont.FAMILY} fontWeight="600" fontSize={paintedName.fontSize} fill={Palette.NAVY}>{paintedName.text}</text>
      </SpeechBubble>
    );
  }

  /** Render the person, cut at the edges of a window of 70 by 62, which hides their legs, and their bubble. */
  render() {
    const { windowX, look } = this.props;
    return (
      <>
        <svg x={windowX - 35} y="120" width="70" height="62">
          <Person {...look} x={35} y={94} scale={1.08} />
        </svg>
        {this.renderBubble()}
      </>
    );
  }
}
