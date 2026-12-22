import {
  CompanyBusIllustrationPalette as Palette,
  CompanyBusScene,
  CompanyBusSign,
} from "./constants";
import LocalizedComponent from "./LocalizedComponent";

/** What the bus needs: the company name to paint on its side. */
interface CompanyBusIllustrationProps {
  companyName: string;
}

/** Drawing of a school bus on the road with the company name, shortened if it is long, on the white sign on its side. */
export default class CompanyBusIllustration extends LocalizedComponent<CompanyBusIllustrationProps> {
  /** Return the text painted on the sign: the trimmed company name, shortened with an ellipsis if it is long, or the default name if it is empty. */
  private get paintedName() {
    const name = this.props.companyName.trim();
    // Array.from splits by code point, so an emoji is never cut in half.
    const characters = Array.from(name);
    if (characters.length <= CompanyBusSign.MAX_CHARACTERS) {
      return name || this.copy.defaultCompanyName;
    }
    const start = characters.slice(0, CompanyBusSign.MAX_CHARACTERS - 1);
    return start.join("").trimEnd() + CompanyBusSign.ELLIPSIS;
  }

  /** Return the most room that a character may take on the sign, as a share of the font size. */
  private characterEms(character: string) {
    if (CompanyBusSign.NARROW_CHARACTER.test(character)) {
      return CompanyBusSign.NARROW_CHARACTER_EMS;
    }
    if (CompanyBusSign.MEDIUM_CHARACTER.test(character)) {
      return CompanyBusSign.MEDIUM_CHARACTER_EMS;
    }
    return CompanyBusSign.WIDE_CHARACTER_EMS;
  }

  /** Return the font size that keeps the painted name inside the sign: the largest one for short names, and smaller the more room the letters may take. */
  private get signFontSize() {
    // An emoji counts as two wide characters, its two halves, because it is wider than any letter.
    const widthInEms = this.paintedName.split("").reduce(
      (ems, character) => ems + this.characterEms(character),
      0,
    );
    return Math.min(
      CompanyBusSign.MAX_FONT_SIZE,
      Math.floor(CompanyBusSign.TEXT_WIDTH / widthInEms),
    );
  }

  /** Render the sky, the sun, a cloud and the hills. */
  private renderLandscape() {
    return (
      <>
        <rect width="560" height="520" fill={Palette.SKY} />
        <circle cx="462" cy="82" r="38" fill={Palette.SUN} />
        <g fill={Palette.WHITE}>
          <ellipse cx="120" cy="76" rx="52" ry="17" />
          <circle cx="104" cy="62" r="21" />
          <circle cx="136" cy="58" r="26" />
        </g>
        <path d="M0 262 Q140 196 290 250 T560 220 V400 H0Z" fill={Palette.FAR_HILL} />
        <path d="M0 310 Q160 270 320 304 T560 286 V400 H0Z" fill={Palette.NEAR_HILL} />
      </>
    );
  }

  /** Render the road with its curb and lane marking, and the shadow of the bus on it. */
  private renderRoad() {
    return (
      <>
        <rect y="358" width="560" height="162" fill={Palette.ASPHALT} />
        <rect y="358" width="560" height="10" fill={Palette.LIGHT_SLATE} />
        <path d="M20 446 H560" stroke={Palette.WHITE} strokeWidth="8" strokeDasharray="52 36" />
        <ellipse cx="280" cy="384" rx="250" ry="14" fill={Palette.SHADOW} opacity="0.25" />
      </>
    );
  }

  /** Render the bus body with its windows, windshield, headlight and bumper. */
  private renderBody() {
    return (
      <>
        <path d="M66 122 H436 Q466 122 474 152 L488 214 Q526 220 526 254 V322 Q526 342 506 342 H54 Q34 342 34 322 V154 Q34 122 66 122Z" fill={Palette.SCHOOL_YELLOW} />
        <path d="M34 304 H526 V322 Q526 342 506 342 H54 Q34 342 34 322Z" fill={Palette.LOWER_BODY} />
        {[62, 146, 230, 314].map((x) => (
          <g key={x}>
            <rect x={x} y="150" width="70" height="62" rx="12" fill={Palette.WINDOW} />
            <path d={`M${x + 12} 200 L${x + 42} 158`} stroke={Palette.WHITE} strokeWidth="7" strokeLinecap="round" opacity="0.7" />
          </g>
        ))}
        <path d="M400 150 H440 Q450 150 453 160 L466 212 H400Z" fill={Palette.WINDOW} />
        <circle cx="508" cy="270" r="11" fill={Palette.HEADLIGHT} />
        <rect x="506" y="318" width="30" height="14" rx="7" fill={Palette.NAVY} />
      </>
    );
  }

  /** Render the white sign with the company name centered on it. */
  private renderSign() {
    return (
      <>
        <rect x="54" y="230" width="418" height="60" rx="12" fill={Palette.WHITE} />
        <text x="263" y="260" textAnchor="middle" dominantBaseline="central" fontFamily="Lexend Variable, sans-serif" fontWeight="700" fontSize={this.signFontSize} fill={Palette.NAVY}>{this.paintedName}</text>
      </>
    );
  }

  /** Render the two wheels: a tire, its hubcap and the hub. */
  private renderWheels() {
    return [146, 406].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy="346" r="36" fill={Palette.NAVY} />
        <circle cx={cx} cy="346" r="16" fill={Palette.LIGHT_SLATE} />
        <circle cx={cx} cy="346" r="6" fill={Palette.ASPHALT} />
      </g>
    ));
  }

  /** Render the accessible drawing, back to front, clipped to a rounded frame. */
  render() {
    return (
      <svg viewBox="0 0 560 520" role="img" aria-label={this.copy.companyBusName(this.paintedName)} className="block h-auto w-full">
        <defs>
          <clipPath id={CompanyBusScene.CLIP_ID}>
            <rect width="560" height="520" rx="28" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${CompanyBusScene.CLIP_ID})`}>
          {this.renderLandscape()}
          {this.renderRoad()}
          {this.renderBody()}
          {this.renderSign()}
          {this.renderWheels()}
        </g>
      </svg>
    );
  }
}
