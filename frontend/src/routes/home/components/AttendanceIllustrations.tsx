import { Component, type ReactNode } from "react";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";

/** The props of an attendance illustration: its accessible name. */
interface AttendanceIllustrationProps {
  name: string;
}

/** The props of the shared illustration frame: its accessible name, the color of its floor shadow and the drawing on top. */
interface AttendanceIllustrationFrameProps {
  name: string;
  floorColor: string;
  children: ReactNode;
}

/** Accessible image that both attendance illustrations share: the same canvas, with a floor shadow under the drawing. */
class AttendanceIllustrationFrame extends Component<AttendanceIllustrationFrameProps> {
  /** Render the canvas, the floor shadow and then the drawing, back to front. */
  render() {
    return (
      <svg viewBox="0 0 440 220" role="img" aria-label={this.props.name} className="block h-auto w-full">
        <ellipse cx="220" cy="206" rx="150" ry="10" fill={this.props.floorColor} />
        {this.props.children}
      </svg>
    );
  }
}

/** One row of the route list on the phone: where it sits, how long the child's name line is and whether the child is present. */
interface PhoneListRow {
  y: number;
  nameEnd: number;
  present: boolean;
}

/** Drawing of a phone that shows the route's list, with each child marked present or absent. It contains no words. */
export class WebAttendanceIllustration extends Component<AttendanceIllustrationProps> {
  /** The rows of the list, top to bottom. */
  private static readonly ROWS: readonly PhoneListRow[] = [
    { y: 56, nameEnd: 214, present: true },
    { y: 88, nameEnd: 222, present: true },
    { y: 120, nameEnd: 232, present: false },
    { y: 152, nameEnd: 218, present: true },
  ];

  /** Render the phone and its screen. */
  private renderPhone() {
    return (
      <>
        <rect x="140" y="8" width="160" height="196" rx="26" fill={Palette.NAVY} />
        <rect x="150" y="22" width="140" height="170" rx="16" fill={Palette.WHITE} />
        <rect x="196" y="12" width="48" height="6" rx="3" fill={Palette.PHONE_SPEAKER} />
        <path d="M165 40 H236" stroke={Palette.NAVY} strokeWidth="7" strokeLinecap="round" />
      </>
    );
  }

  /** Render one row of the list: its background, a line for the child's name and its present or absent mark. */
  private renderRow(row: PhoneListRow) {
    const markY = row.y + 13;
    return (
      <g key={row.y}>
        <rect x="160" y={row.y} width="120" height="26" rx="8" fill={Palette.PHONE_LIST_ROW} />
        <path d={`M170 ${markY} H${row.nameEnd}`} stroke={Palette.PHONE_LIST_NAME} strokeWidth="5" strokeLinecap="round" />
        {row.present ? (
          <>
            <circle cx="266" cy={markY} r="8" fill={Palette.DEEP_GREEN} />
            <path d={`M262 ${markY} l3 3 l5 -6`} stroke={Palette.WHITE} strokeWidth="2" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <circle cx="266" cy={markY} r="8" fill={Palette.WHITE} stroke={Palette.LIGHT_SLATE} strokeWidth="2" />
        )}
      </g>
    );
  }

  /** Render the check badge beside the phone and a sparkle. */
  private renderDecorations() {
    return (
      <>
        <circle cx="96" cy="70" r="28" fill={Palette.LIGHT_INDIGO} />
        <path d="M84 70 l9 9 l16 -18" stroke={Palette.BRAND_BLUE} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M332 120 l5 12 l12 5 l-12 5 l-5 12 l-5 -12 l-12 -5 l12 -5z" fill={Palette.SCHOOL_YELLOW} />
      </>
    );
  }

  /** Render the drawing inside the shared frame, back to front. */
  render() {
    return (
      <AttendanceIllustrationFrame name={this.props.name} floorColor={Palette.LIGHT_INDIGO}>
        {this.renderPhone()}
        {WebAttendanceIllustration.ROWS.map((row) => this.renderRow(row))}
        {this.renderDecorations()}
      </AttendanceIllustrationFrame>
    );
  }
}

/** Drawing of a phone that takes a photo of a paper attendance list. It contains no words. */
export class PhotoAttendanceIllustration extends Component<AttendanceIllustrationProps> {
  /** Render the tilted paper list, with handwritten scribbles and pen check marks. */
  private renderPaperList() {
    return (
      <g transform="rotate(-6 170 110)">
        <rect x="96" y="20" width="150" height="180" rx="6" fill={Palette.WHITE} stroke={Palette.PAPER_EDGE} strokeWidth="2" />
        <path d="M112 50 H230 M112 78 H230 M112 106 H230 M112 134 H230 M112 162 H230" stroke={Palette.LIGHT_SLATE} strokeWidth="2" />
        <path d="M116 44 q10 -8 20 0 t20 0 M116 72 q8 -6 18 0 t26 0 M116 100 q10 -8 22 0 t14 0 M116 128 q10 -6 18 0 t24 0" stroke={Palette.DARK_SLATE} strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M206 40 l5 6 l10 -12 M206 68 l5 6 l10 -12 M206 124 l5 6 l10 -12" stroke={Palette.DEEP_RED} strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
    );
  }

  /** Render the phone in camera mode: its framing corners, the focus ring and the shutter button. */
  private renderCameraPhone() {
    return (
      <>
        <rect x="238" y="58" width="104" height="146" rx="18" fill={Palette.NAVY} />
        <rect x="246" y="72" width="88" height="112" rx="10" fill={Palette.NEAR_BLACK} />
        <path d="M254 82 h14 M254 82 v14 M326 82 h-14 M326 82 v14 M254 174 h14 M254 174 v-14 M326 174 h-14 M326 174 v-14" stroke={Palette.SCHOOL_YELLOW} strokeWidth="3" strokeLinecap="round" />
        <circle cx="290" cy="128" r="16" fill="none" stroke={Palette.SCREEN_BLUE} strokeWidth="3" />
        <circle cx="290" cy="194" r="6" fill={Palette.WHITE} />
      </>
    );
  }

  /** Render the drawing inside the shared frame, back to front. */
  render() {
    return (
      <AttendanceIllustrationFrame name={this.props.name} floorColor={Palette.SAND_FLOOR}>
        {this.renderPaperList()}
        {this.renderCameraPhone()}
      </AttendanceIllustrationFrame>
    );
  }
}

/** Decorative spreadsheet icon of the export band: a green sheet with grid lines and a white cross. Screen readers skip it. */
export class SpreadsheetIcon extends Component {
  /** Render the sheet, its grid lines and the cross, back to front. */
  render() {
    return (
      <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" className="shrink-0">
        <rect x="8" y="6" width="48" height="52" rx="8" fill={Palette.DEEP_GREEN} />
        <path d="M8 24 H56 M8 38 H56 M26 6 V58" stroke={Palette.WHITE} strokeWidth="2.5" opacity="0.7" />
        <path d="M34 28 l12 14 M46 28 l-12 14" stroke={Palette.WHITE} strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }
}
