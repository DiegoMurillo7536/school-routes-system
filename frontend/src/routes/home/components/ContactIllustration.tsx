import { DrawingFont, DrawingPalette as Palette } from "@/shared/drawings/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** Drawing of a bus stop sign that reads "last stop" beside a road that leads to three stops. The sign's words follow the page language. */
export default class ContactIllustration extends LocalizedComponent {
  /** Render the sky, the hills and the sun. */
  private renderLandscape() {
    return (
      <>
        <rect x="0" y="0" width="480" height="360" rx="28" fill={Palette.PALE_SKY_BLUE} />
        <path d="M0 230 Q120 190 240 220 T480 200 V360 H0Z" fill={Palette.FAR_HILL} />
        <path d="M0 270 Q140 240 260 268 T480 250 V360 H0Z" fill={Palette.NEAR_HILL} />
        <circle cx="400" cy="70" r="34" fill={Palette.SUN_YELLOW} />
      </>
    );
  }

  /** Render the road, its dashed route line and the three stops along it: email, LinkedIn and portfolio, in that order. */
  private renderRoad() {
    const roadPath = "M60 320 C140 250 200 330 280 270 S400 230 440 250";
    return (
      <>
        <path d={roadPath} stroke={Palette.WHITE} strokeWidth="14" fill="none" strokeLinecap="round" />
        <path d={roadPath} stroke={Palette.DEEP_RED} strokeWidth="3" strokeDasharray="8 8" fill="none" strokeLinecap="round" />
        <circle cx="150" cy="282" r="12" fill={Palette.NAVY} />
        <circle cx="280" cy="270" r="12" fill={Palette.BRAND_BLUE} />
        <circle cx="400" cy="240" r="12" fill={Palette.DEEP_GREEN} />
      </>
    );
  }

  /** Render one word of the sign, centered on the sign at the given height and in the given color. */
  private renderSignWord(word: string, y: number, color: string) {
    return (
      <text x="145" y={y} textAnchor="middle" fontFamily={DrawingFont.FAMILY} fontWeight="700" fontSize="20" fill={color}>{word}</text>
    );
  }

  /** Render the sign on its pole, with its two translated words, and the pole's shadow. */
  private renderSign() {
    const [firstWord, secondWord] = this.copy.contactSignWords;
    return (
      <>
        <rect x="96" y="70" width="8" height="190" rx="4" fill={Palette.DARK_SLATE} />
        <rect x="50" y="40" width="190" height="80" rx="16" fill={Palette.NAVY} />
        {this.renderSignWord(firstWord, 76, Palette.WHITE)}
        {this.renderSignWord(secondWord, 102, Palette.SCHOOL_YELLOW)}
        <ellipse cx="100" cy="262" rx="26" ry="6" fill={Palette.NEAR_BLACK} opacity="0.15" />
      </>
    );
  }

  /** Render the accessible drawing, back to front. */
  render() {
    return (
      <svg viewBox="0 0 480 360" role="img" aria-label={this.copy.contactIllustrationName} className="block h-auto w-full">
        {this.renderLandscape()}
        {this.renderRoad()}
        {this.renderSign()}
      </svg>
    );
  }
}
