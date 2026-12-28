import { CompanyBusSign } from "@/routes/demo/constants";
import { PaintedName } from "@/routes/demo/utils/PaintedName";
import Bus from "@/shared/drawings/Bus";
import Cloud from "@/shared/drawings/Cloud";
import { DrawingPalette as Palette } from "@/shared/drawings/constants";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** What the drawing needs: the company name to paint on the side of the bus. */
interface WideBusIllustrationProps {
  companyName: string;
}

/** Wide drawing of a school bus on the road with the company name, shortened if it is long, on the white sign on its side. */
export default class WideBusIllustration extends LocalizedComponent<WideBusIllustrationProps> {
  /** Render the sky, the sun, a cloud and the hills. */
  private renderLandscape() {
    return (
      <>
        <rect width="1104" height="390" fill={Palette.PALE_SKY_BLUE} />
        <circle cx="150" cy="74" r="38" fill={Palette.SUN_YELLOW} />
        <Cloud x={960} y={82} />
        <path d="M0 220 Q260 150 560 216 T1104 180 V370 H0Z" fill={Palette.FAR_HILL} />
        <path d="M0 276 Q300 232 620 272 T1104 250 V370 H0Z" fill={Palette.NEAR_HILL} />
      </>
    );
  }

  /** Render the road with its curb. */
  private renderRoad() {
    return (
      <>
        <rect y="328" width="1104" height="62" fill={Palette.DARK_SLATE} />
        <rect y="328" width="1104" height="10" fill={Palette.LIGHT_SLATE} />
      </>
    );
  }

  /** Render the accessible drawing in a rounded frame as wide as its place. On narrow screens it keeps its height and crops its sides, so that the bus in the middle stays large enough to read. */
  render() {
    const paintedName = new PaintedName(
      this.props.companyName,
      this.copy.defaultCompanyName,
      CompanyBusSign,
    );
    return (
      <svg viewBox="0 0 1104 390" preserveAspectRatio="xMidYMid slice" role="img" aria-label={this.copy.companyBusName(paintedName.text)} className="block h-[clamp(230px,34vw,390px)] w-full rounded-panel">
        {this.renderLandscape()}
        {this.renderRoad()}
        <Bus x={552} y={354} sign={paintedName.text} signFontSize={paintedName.fontSize} />
      </svg>
    );
  }
}
