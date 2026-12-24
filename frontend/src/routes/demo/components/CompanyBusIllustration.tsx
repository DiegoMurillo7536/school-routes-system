import { CompanyBusScene } from "@/routes/demo/constants";
import Bus from "@/shared/drawings/Bus";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";
import { PaintedCompanyName } from "@/routes/demo/utils/PaintedCompanyName";

/** What the bus needs: the company name to paint on its side. */
interface CompanyBusIllustrationProps {
  companyName: string;
}

/** Drawing of a school bus on the road with the company name, shortened if it is long, on the white sign on its side. */
export default class CompanyBusIllustration extends LocalizedComponent<CompanyBusIllustrationProps> {
  /** Render the sky, the sun, a cloud and the hills. */
  private renderLandscape() {
    return (
      <>
        <rect width="560" height="520" fill={Palette.PALE_SKY_BLUE} />
        <circle cx="462" cy="82" r="38" fill={Palette.SUN_YELLOW} />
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

  /** Render the road with its curb and lane marking. */
  private renderRoad() {
    return (
      <>
        <rect y="358" width="560" height="162" fill={Palette.DARK_SLATE} />
        <rect y="358" width="560" height="10" fill={Palette.LIGHT_SLATE} />
        <path d="M20 446 H560" stroke={Palette.WHITE} strokeWidth="8" strokeDasharray="52 36" />
      </>
    );
  }

  /** Render the accessible drawing, back to front, clipped to a rounded frame. */
  render() {
    const paintedName = new PaintedCompanyName(
      this.props.companyName,
      this.copy.defaultCompanyName,
    );
    return (
      <svg viewBox="0 0 560 520" role="img" aria-label={this.copy.companyBusName(paintedName.text)} className="block h-auto w-full">
        <defs>
          <clipPath id={CompanyBusScene.CLIP_ID}>
            <rect width="560" height="520" rx="28" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${CompanyBusScene.CLIP_ID})`}>
          {this.renderLandscape()}
          {this.renderRoad()}
          <Bus x={280} y={384} sign={paintedName.text} signFontSize={paintedName.fontSize} />
        </g>
      </svg>
    );
  }
}
